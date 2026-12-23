import { beforeEach, describe, expect, it } from 'vitest'
import {
  cancelBooking,
  configureMockApi,
  createBooking,
  getBookingById,
  getBookings,
  getMockApiConfig,
  getParkingGrounds,
  getParkingWindows,
  isParkingApiError,
  resetMockApi,
} from './index'

// Fixed timestamp: 2026-12-23 at 10:30:00 local time
const FIXED_NOW = new Date(2026, 11, 23, 10, 30, 0, 0).getTime()

describe('TDB Parking Mock API', () => {
  beforeEach(() => {
    resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  it('uses 200-1500ms latency and 20% failure rate by default', () => {
    resetMockApi()
    const defaults = getMockApiConfig()

    expect(defaults.minLatencyMs).toBe(200)
    expect(defaults.maxLatencyMs).toBe(1500)
    expect(defaults.failureRate).toBe(0.2)
  })

  it('seeds at least three parking grounds', async () => {
    const grounds = await getParkingGrounds()

    expect(grounds.length).toBeGreaterThanOrEqual(3)
    expect(grounds.every((g) => g.isActive && g.totalCapacity > 0)).toBe(true)
  })

  it('generates 7 days of windows including full and already-started windows', async () => {
    const windows = await getParkingWindows({ groundId: 'nilakkal-p1' })
    const uniqueDates = new Set(windows.map((w) => w.date))

    expect(uniqueDates.size).toBe(7)
    expect(windows.some((w) => w.status === 'started')).toBe(true)
    expect(windows.some((w) => w.status === 'full' && w.availableSlots === 0)).toBe(
      true,
    )
    expect(windows.some((w) => w.status === 'available' && w.availableSlots > 0)).toBe(
      true,
    )
  })

  it('simulates transient network failures deterministically when failureRate is 1', async () => {
    configureMockApi({ failureRate: 1 })

    try {
      await getParkingGrounds()
      expect.unreachable('Expected getParkingGrounds to throw NETWORK_ERROR')
    } catch (error) {
      expect(isParkingApiError(error)).toBe(true)
      if (isParkingApiError(error)) {
        expect(error.code).toBe('NETWORK_ERROR')
        expect(error.statusCode).toBe(503)
        expect(error.retryable).toBe(true)
      }
    }
  })

  it('creates a booking, updates window capacity, and retrieves it by ID and reference code', async () => {
    const windows = await getParkingWindows({ groundId: 'nilakkal-p1' })
    const target = windows.find((w) => w.status === 'available')
    expect(target).toBeDefined()
    if (!target) return

    const booking = await createBooking({
      groundId: 'nilakkal-p1',
      windowId: target.id,
      pilgrimName: 'Arjun Nair',
      phoneNumber: '9876543210',
      vehicleNumbers: ['kl-01-ab-1234'],
      vehicleCategory: 'car',
    })

    expect(booking.status).toBe('confirmed')
    expect(booking.spacesCount).toBe(1)
    expect(booking.vehicleNumbers).toEqual(['KL-01-AB-1234'])
    expect(booking.referenceCode).toMatch(/^TDB-\d+$/)

    const byId = await getBookingById(booking.id)
    const byRef = await getBookingById(booking.referenceCode.toLowerCase())
    expect(byId).toEqual(booking)
    expect(byRef).toEqual(booking)

    const updatedWindows = await getParkingWindows({
      groundId: 'nilakkal-p1',
      date: target.date,
    })
    const updatedTarget = updatedWindows.find((w) => w.id === target.id)
    expect(updatedTarget?.bookedCount).toBe(target.bookedCount + 1)
    expect(updatedTarget?.availableSlots).toBe(target.availableSlots - 1)
  })

  it('rejects bookings for full windows, already-started windows, and unsupported vehicles', async () => {
    const nilakkalWindows = await getParkingWindows({ groundId: 'nilakkal-p1' })
    const fullWindow = nilakkalWindows.find((w) => w.status === 'full')
    const startedWindow = nilakkalWindows.find((w) => w.status === 'started')

    expect(fullWindow).toBeDefined()
    expect(startedWindow).toBeDefined()
    if (!fullWindow || !startedWindow) return

    await expect(
      createBooking({
        groundId: 'nilakkal-p1',
        windowId: fullWindow.id,
        pilgrimName: 'Suresh Menon',
        phoneNumber: '9876500001',
        vehicleNumbers: ['KL07CD4321'],
        vehicleCategory: 'car',
      }),
    ).rejects.toMatchObject({ code: 'WINDOW_FULL' })

    await expect(
      createBooking({
        groundId: 'nilakkal-p1',
        windowId: startedWindow.id,
        pilgrimName: 'Suresh Menon',
        phoneNumber: '9876500001',
        vehicleNumbers: ['KL07CD4321'],
        vehicleCategory: 'car',
      }),
    ).rejects.toMatchObject({ code: 'WINDOW_ALREADY_STARTED' })

    const pampaWindows = await getParkingWindows({ groundId: 'pampa-hilltop' })
    const pampaAvailable = pampaWindows.find((w) => w.status === 'available')
    expect(pampaAvailable).toBeDefined()
    if (!pampaAvailable) return

    await expect(
      createBooking({
        groundId: 'pampa-hilltop',
        windowId: pampaAvailable.id,
        pilgrimName: 'Suresh Menon',
        phoneNumber: '9876500001',
        vehicleNumbers: ['KL07CD4321'],
        vehicleCategory: 'bus',
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
  })

  it('prevents overselling when concurrent booking requests exceed remaining capacity', async () => {
    // pampa-hilltop dayOffset=2 slotIndex=1 is seeded with exactly 2 slots left
    const windows = await getParkingWindows({ groundId: 'pampa-hilltop' })
    const scarceWindow = windows.find((w) => w.availableSlots === 2)
    expect(scarceWindow).toBeDefined()
    if (!scarceWindow) return

    // Add real async jitter to simulate overlapping concurrent requests
    configureMockApi({
      minLatencyMs: 5,
      maxLatencyMs: 25,
      failureRate: 0,
      random: () => Math.random(),
    })

    const requests = Array.from({ length: 10 }, (_, index) =>
      createBooking({
        groundId: 'pampa-hilltop',
        windowId: scarceWindow.id,
        pilgrimName: `Pilgrim ${index + 1}`,
        phoneNumber: `987654321${index}`,
        vehicleNumbers: [`KL01AA100${index}`],
        vehicleCategory: 'car',
      }),
    )

    const results = await Promise.allSettled(requests)
    const fulfilled = results.filter((r) => r.status === 'fulfilled')
    const rejected = results.filter((r) => r.status === 'rejected')

    expect(fulfilled).toHaveLength(2)
    expect(rejected).toHaveLength(8)

    for (const failure of rejected) {
      if (failure.status === 'rejected') {
        expect(isParkingApiError(failure.reason)).toBe(true)
        if (isParkingApiError(failure.reason)) {
          expect(failure.reason.code).toBe('WINDOW_FULL')
        }
      }
    }

    const refreshed = (
      await getParkingWindows({
        groundId: 'pampa-hilltop',
        date: scarceWindow.date,
      })
    ).find((w) => w.id === scarceWindow.id)

    expect(refreshed?.availableSlots).toBe(0)
    expect(refreshed?.bookedCount).toBe(scarceWindow.totalCapacity)
    expect(refreshed?.status).toBe('full')
  })

  it('cancels a booking, restores capacity, and prevents double cancellation', async () => {
    const windows = await getParkingWindows({ groundId: 'erumely-ground' })
    const target = windows.find((w) => w.status === 'available')
    expect(target).toBeDefined()
    if (!target) return

    const booking = await createBooking({
      groundId: 'erumely-ground',
      windowId: target.id,
      pilgrimName: 'Lakshmi Pillai',
      phoneNumber: '9447012345',
      vehicleNumbers: ['KL05XY9988', 'KL05XY9989'],
      vehicleCategory: 'suv',
    })

    const cancelled = await cancelBooking(booking.id)
    expect(cancelled.status).toBe('cancelled')
    expect(cancelled.cancelledAt).toBeDefined()

    const refreshed = (
      await getParkingWindows({
        groundId: 'erumely-ground',
        date: target.date,
      })
    ).find((w) => w.id === target.id)
    expect(refreshed?.bookedCount).toBe(target.bookedCount)
    expect(refreshed?.availableSlots).toBe(target.availableSlots)

    await expect(cancelBooking(booking.id)).rejects.toMatchObject({
      code: 'BOOKING_ALREADY_CANCELLED',
    })
  })

  it('enforces idempotency across repeated requests and post-commit response failures', async () => {
    const windows = await getParkingWindows({ groundId: 'pampa-hilltop' })
    const target = windows.find(
      (w) => w.status === 'available' && w.availableSlots === 10,
    )
    expect(target).toBeDefined()
    if (!target) return

    // Simulate server commit followed by client-visible network failure
    configureMockApi({ failAfterBookingCommit: true })

    await expect(
      createBooking({
        groundId: 'pampa-hilltop',
        windowId: target.id,
        pilgrimName: 'Karthik Nair',
        phoneNumber: '9876543210',
        vehicleNumbers: ['KL01CD1111', 'KL01CD2222'],
        vehicleCategory: 'car',
        idempotencyKey: 'idem-test-1',
      }),
    ).rejects.toMatchObject({ code: 'NETWORK_ERROR' })

    // Retry with the same idempotencyKey after network recovers
    configureMockApi({ failAfterBookingCommit: false })

    const retryResult = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: target.id,
      pilgrimName: 'Karthik Nair',
      phoneNumber: '9876543210',
      vehicleNumbers: ['KL01CD1111', 'KL01CD2222'],
      vehicleCategory: 'car',
      idempotencyKey: 'idem-test-1',
    })

    const allBookings = await getBookings()
    expect(allBookings).toHaveLength(1)
    expect(allBookings[0]).toEqual(retryResult)

    // Capacity deducted only once (10 -> 8)
    const refreshed = (
      await getParkingWindows({ groundId: 'pampa-hilltop', date: target.date })
    ).find((w) => w.id === target.id)
    expect(refreshed?.availableSlots).toBe(8)

    // Genuinely new idempotencyKey creates a second booking
    const secondBooking = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: target.id,
      pilgrimName: 'Divya Menon',
      phoneNumber: '9876543211',
      vehicleNumbers: ['KL01CD3333'],
      vehicleCategory: 'car',
      idempotencyKey: 'idem-test-2',
    })
    expect(secondBooking.id).not.toBe(retryResult.id)
    expect(await getBookings()).toHaveLength(2)
  })
})
