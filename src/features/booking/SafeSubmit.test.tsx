import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as mockApi from '@/services/mockApi'
import { ParkingBookingFlow } from './ParkingBookingFlow'

const FIXED_NOW = new Date(2026, 11, 23, 10, 30, 0, 0).getTime()

function renderFlow() {
  return render(
    <MemoryRouter>
      <ParkingBookingFlow />
    </MemoryRouter>,
  )
}

describe('P3 – Safe Submit & Idempotency', () => {
  beforeEach(() => {
    mockApi.resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      failAfterBookingCommit: false,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('prevents duplicate bookings when double-clicking Confirm and disables button during submission', async () => {
    const user = userEvent.setup()
    const createSpy = vi.spyOn(mockApi, 'createBooking')

    renderFlow()

    await user.click(
      await screen.findByRole('button', { name: /Pampa Hilltop Parking/i }),
    )
    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    await user.click(
      await screen.findByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
      }),
    )

    await user.type(screen.getByLabelText('Pilgrim Name'), 'Arjun Nair')
    await user.type(screen.getByLabelText('Phone Number'), '9876543210')
    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL01AB1001',
    )

    // Add brief latency so the button is in-flight during double click
    mockApi.configureMockApi({ minLatencyMs: 40, maxLatencyMs: 40 })

    const submitButton = screen.getByRole('button', {
      name: 'Confirm Parking Booking',
    })
    await user.dblClick(submitButton)

    await waitFor(() => {
      expect(submitButton).toBeDisabled()
    })

    const confirmation = await screen.findByRole('region', {
      name: 'Booking confirmation',
    })
    expect(confirmation).toHaveTextContent('9 spaces remaining')
    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(await mockApi.getBookings()).toHaveLength(1)
  })

  it('reuses the same idempotency key on retry after post-commit failure, preserving form inputs and deducting capacity once', async () => {
    const user = userEvent.setup()
    const createSpy = vi.spyOn(mockApi, 'createBooking')

    renderFlow()

    await user.click(
      await screen.findByRole('button', { name: /Pampa Hilltop Parking/i }),
    )
    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    await user.click(
      await screen.findByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
      }),
    )

    await user.type(screen.getByLabelText('Pilgrim Name'), 'Lakshmi Pillai')
    await user.type(screen.getByLabelText('Phone Number'), '9447012345')

    const spacesInput = screen.getByLabelText('Number of Spaces')
    await user.clear(spacesInput)
    await user.type(spacesInput, '2')

    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL05XY1111',
    )
    await user.type(
      screen.getByLabelText('Vehicle 2 Registration Number'),
      'KL05XY2222',
    )

    // Server commits booking, then response fails
    mockApi.configureMockApi({ failAfterBookingCommit: true })

    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/network response failed/i)

    // All entered form values remain intact
    expect(screen.getByLabelText('Pilgrim Name')).toHaveValue('Lakshmi Pillai')
    expect(screen.getByLabelText('Phone Number')).toHaveValue('9447012345')
    expect(screen.getByLabelText('Number of Spaces')).toHaveValue(2)
    expect(
      screen.getByLabelText('Vehicle 1 Registration Number'),
    ).toHaveValue('KL05XY1111')
    expect(
      screen.getByLabelText('Vehicle 2 Registration Number'),
    ).toHaveValue('KL05XY2222')

    // Retry after network recovers
    mockApi.configureMockApi({ failAfterBookingCommit: false })
    await user.click(screen.getByRole('button', { name: 'Retry Booking' }))

    const confirmation = await screen.findByRole('region', {
      name: 'Booking confirmation',
    })
    expect(confirmation).toHaveTextContent('Booking Confirmed')
    expect(confirmation).toHaveTextContent('8 spaces remaining')

    // Same idempotency key was reused across both calls
    expect(createSpy).toHaveBeenCalledTimes(2)
    const firstKey = createSpy.mock.calls[0]?.[0].idempotencyKey
    const secondKey = createSpy.mock.calls[1]?.[0].idempotencyKey
    expect(firstKey).toBeDefined()
    expect(secondKey).toBe(firstKey)

    // Only one booking exists and capacity was deducted once (10 -> 8)
    expect(await mockApi.getBookings()).toHaveLength(1)
    expect(
      screen.getByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*8 spaces remaining/i,
      }),
    ).toBeInTheDocument()

    // A genuinely new booking uses a new idempotency key
    await user.click(screen.getByRole('button', { name: 'Book Another Slot' }))
    await user.click(
      screen.getByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*8 spaces remaining/i,
      }),
    )
    await user.type(screen.getByLabelText('Pilgrim Name'), 'Suresh Menon')
    await user.type(screen.getByLabelText('Phone Number'), '9876500001')
    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL07ZZ9999',
    )
    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    await screen.findByRole('region', { name: 'Booking confirmation' })
    const thirdKey = createSpy.mock.calls[2]?.[0].idempotencyKey
    expect(thirdKey).toBeDefined()
    expect(thirdKey).not.toBe(firstKey)
    expect(await mockApi.getBookings()).toHaveLength(2)
  })
})
