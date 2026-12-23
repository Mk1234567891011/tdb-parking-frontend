import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  cancelBooking,
  configureMockApi,
  createBooking,
  getParkingWindows,
  resetMockApi,
} from '@/services/mockApi'
import { formatTimeIST } from '@/utils/formatters'
import { MyBookingsView } from './MyBookingsView'

// Fixed timestamp: 23 Dec 2026 at 10:30:00 IST (05:00:00 UTC)
const FIXED_NOW = new Date('2026-12-23T05:00:00.000Z').getTime()
// Later timestamp: 23 Dec 2026 at 12:30:00 IST (07:00:00 UTC) — after 12:00 PM window starts
const AFTER_AFTERNOON_START = new Date('2026-12-23T07:00:00.000Z').getTime()

describe('P4 – My Bookings and Cancellation', () => {
  beforeEach(() => {
    resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      failAfterBookingCommit: false,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  it('retrieves bookings by phone number and displays details in IST', async () => {
    const user = userEvent.setup()

    const pampaWindows = await getParkingWindows({
      groundId: 'pampa-hilltop',
      date: '2026-12-25',
    })
    const targetWindow = pampaWindows.find((w) => w.availableSlots === 10)
    expect(targetWindow).toBeDefined()
    if (!targetWindow) return

    const booking = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Arjun Nair',
      phoneNumber: '9876543210',
      vehicleNumbers: ['KL01AB1001', 'KL01AB1002'],
      vehicleCategory: 'car',
    })

    // Unrelated booking under a different phone number
    await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Other Pilgrim',
      phoneNumber: '9111122222',
      vehicleNumbers: ['KL02ZZ9999'],
      vehicleCategory: 'car',
    })

    render(<MyBookingsView />)

    await user.type(
      screen.getByLabelText('Pilgrim Phone Number'),
      '9876543210',
    )
    await user.click(screen.getByRole('button', { name: 'Search Bookings' }))

    const card = await screen.findByRole('article', {
      name: `Booking ${booking.referenceCode}`,
    })
    expect(card).toHaveTextContent('Pampa Hilltop Parking')
    expect(card).toHaveTextContent('25 Dec 2026')
    expect(card).toHaveTextContent(formatTimeIST(targetWindow.startTime))
    expect(card).toHaveTextContent('KL01AB1001')
    expect(card).toHaveTextContent('KL01AB1002')
    expect(card).toHaveTextContent('Confirmed')

    expect(screen.queryByText('Other Pilgrim')).not.toBeInTheDocument()
  })

  it('cancels an eligible booking, updates the list immediately, and releases capacity', async () => {
    const user = userEvent.setup()

    const pampaWindows = await getParkingWindows({
      groundId: 'pampa-hilltop',
      date: '2026-12-25',
    })
    const targetWindow = pampaWindows.find((w) => w.availableSlots === 10)
    expect(targetWindow).toBeDefined()
    if (!targetWindow) return

    const booking = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Lakshmi Pillai',
      phoneNumber: '9447012345',
      vehicleNumbers: ['KL05XY1111', 'KL05XY2222'],
      vehicleCategory: 'suv',
    })

    // Confirm capacity dropped from 10 to 8
    const beforeCancel = (
      await getParkingWindows({
        groundId: 'pampa-hilltop',
        date: '2026-12-25',
      })
    ).find((w) => w.id === targetWindow.id)
    expect(beforeCancel?.availableSlots).toBe(8)

    render(<MyBookingsView />)

    await user.type(
      screen.getByLabelText('Pilgrim Phone Number'),
      '9447012345',
    )
    await user.click(screen.getByRole('button', { name: 'Search Bookings' }))

    const card = await screen.findByRole('article', {
      name: `Booking ${booking.referenceCode}`,
    })
    await user.click(within(card).getByRole('button', { name: 'Cancel Booking' }))

    const dialog = screen.getByRole('dialog')
    await user.click(
      within(dialog).getByRole('button', { name: 'Confirm Cancellation' }),
    )

    expect(card).toHaveTextContent('Cancelled')
    expect(
      within(card).queryByRole('button', { name: 'Cancel Booking' }),
    ).not.toBeInTheDocument()

    // Confirm capacity was released back to 10
    const afterCancel = (
      await getParkingWindows({
        groundId: 'pampa-hilltop',
        date: '2026-12-25',
      })
    ).find((w) => w.id === targetWindow.id)
    expect(afterCancel?.availableSlots).toBe(10)
  })

  it('prevents cancellation of an already-started window and explains why', async () => {
    const user = userEvent.setup()

    const todayWindows = await getParkingWindows({
      groundId: 'pampa-hilltop',
      date: '2026-12-23',
    })
    const afternoonWindow = todayWindows.find(
      (w) => w.status === 'available' && w.label.includes('Afternoon'),
    )
    expect(afternoonWindow).toBeDefined()
    if (!afternoonWindow) return

    const booking = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: afternoonWindow.id,
      pilgrimName: 'Suresh Menon',
      phoneNumber: '9876500001',
      vehicleNumbers: ['KL07CD4321'],
      vehicleCategory: 'car',
    })

    // Advance clock past 12:00 PM IST so the afternoon window has started
    configureMockApi({ now: () => AFTER_AFTERNOON_START })

    await expect(cancelBooking(booking.id)).rejects.toMatchObject({
      code: 'WINDOW_ALREADY_STARTED',
    })

    render(<MyBookingsView />)

    await user.type(
      screen.getByLabelText('Pilgrim Phone Number'),
      '9876500001',
    )
    await user.click(screen.getByRole('button', { name: 'Search Bookings' }))

    const card = await screen.findByRole('article', {
      name: `Booking ${booking.referenceCode}`,
    })
    const cancelBtn = within(card).getByRole('button', {
      name: 'Cancel Booking',
    })
    expect(cancelBtn).toBeDisabled()
    expect(card).toHaveTextContent(
      'Cancellation unavailable: this parking window has already started.',
    )
  })

  it('restores previous booking state and displays a clear error when cancellation fails', async () => {
    const user = userEvent.setup()

    const pampaWindows = await getParkingWindows({
      groundId: 'pampa-hilltop',
      date: '2026-12-25',
    })
    const targetWindow = pampaWindows.find((w) => w.availableSlots === 10)
    expect(targetWindow).toBeDefined()
    if (!targetWindow) return

    const booking = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Meera Krishnan',
      phoneNumber: '9876599999',
      vehicleNumbers: ['KL01ZZ5555'],
      vehicleCategory: 'car',
    })

    render(<MyBookingsView />)

    await user.type(
      screen.getByLabelText('Pilgrim Phone Number'),
      '9876599999',
    )
    await user.click(screen.getByRole('button', { name: 'Search Bookings' }))

    const card = await screen.findByRole('article', {
      name: `Booking ${booking.referenceCode}`,
    })

    // Simulate network failure during cancellation
    configureMockApi({ failureRate: 1 })
    await user.click(
      within(card).getByRole('button', { name: 'Cancel Booking' }),
    )

    const dialog = screen.getByRole('dialog')
    await user.click(
      within(dialog).getByRole('button', { name: 'Confirm Cancellation' }),
    )

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/Temporary network error/i)

    // Booking state is restored to Confirmed and Cancel button remains enabled
    expect(card).toHaveTextContent('Confirmed')
    expect(
      within(card).getByRole('button', { name: 'Cancel Booking' }),
    ).toBeEnabled()
  })

  it('filters loaded bookings by status (All, Confirmed, Cancelled)', async () => {
    const user = userEvent.setup()

    const pampaWindows = await getParkingWindows({
      groundId: 'pampa-hilltop',
      date: '2026-12-25',
    })
    const targetWindow = pampaWindows.find((w) => w.availableSlots === 10)
    expect(targetWindow).toBeDefined()
    if (!targetWindow) return

    const first = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Anand Nair',
      phoneNumber: '9876511111',
      vehicleNumbers: ['KL01AA1111'],
      vehicleCategory: 'car',
    })
    const second = await createBooking({
      groundId: 'pampa-hilltop',
      windowId: targetWindow.id,
      pilgrimName: 'Anand Nair',
      phoneNumber: '9876511111',
      vehicleNumbers: ['KL01AA2222'],
      vehicleCategory: 'car',
    })
    await cancelBooking(first.id)

    render(<MyBookingsView />)

    await user.type(
      screen.getByLabelText('Pilgrim Phone Number'),
      '9876511111',
    )
    await user.click(screen.getByRole('button', { name: 'Search Bookings' }))

    await screen.findByRole('article', { name: `Booking ${first.referenceCode}` })
    expect(
      screen.getByRole('article', { name: `Booking ${second.referenceCode}` }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirmed' }))
    expect(
      screen.queryByRole('article', { name: `Booking ${first.referenceCode}` }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: `Booking ${second.referenceCode}` }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancelled' }))
    expect(
      screen.getByRole('article', { name: `Booking ${first.referenceCode}` }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('article', { name: `Booking ${second.referenceCode}` }),
    ).not.toBeInTheDocument()
  })
})
