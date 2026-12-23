import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { configureMockApi, resetMockApi } from '@/services/mockApi'
import { ParkingBookingFlow } from './ParkingBookingFlow'

function renderBookingFlow() {
  return render(
    <MemoryRouter>
      <ParkingBookingFlow />
    </MemoryRouter>,
  )
}

// Fixed timestamp: Wednesday, 23 Dec 2026 at 10:30:00 local time
const FIXED_NOW = new Date(2026, 11, 23, 10, 30, 0, 0).getTime()

describe('P1 – Window List and Booking Form', () => {
  beforeEach(() => {
    resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  it('books three spaces when ten remain and updates remaining capacity', async () => {
    const user = userEvent.setup()
    renderBookingFlow()

    const pampaButton = await screen.findByRole('button', {
      name: /Pampa Hilltop Parking/i,
    })
    await user.click(pampaButton)

    // Day +2 (25 Dec) has Pampa Afternoon window with 10 spaces remaining
    const dateButtons = screen.getAllByRole('button', { pressed: false })
    const dec25Button = dateButtons.find((btn) =>
      btn.textContent?.includes('25 Dec'),
    )
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    const afternoonWindow = await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
    })
    await user.click(afternoonWindow)

    await user.type(screen.getByLabelText('Pilgrim Name'), 'Arjun Nair')
    await user.type(screen.getByLabelText('Phone Number'), '9876543210')

    const spacesInput = screen.getByLabelText('Number of Spaces')
    await user.clear(spacesInput)
    await user.type(spacesInput, '3')

    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL01AB1001',
    )
    await user.type(
      screen.getByLabelText('Vehicle 2 Registration Number'),
      'KL01AB1002',
    )
    await user.type(
      screen.getByLabelText('Vehicle 3 Registration Number'),
      'KL01AB1003',
    )

    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    const confirmation = await screen.findByRole('region', {
      name: 'Booking confirmation',
    })
    expect(confirmation).toHaveTextContent('Booking Confirmed')
    expect(confirmation).toHaveTextContent(/Reference:\s*TDB-\d+/)
    expect(confirmation).toHaveTextContent('3 spaces')
    expect(confirmation).toHaveTextContent('KL01AB1001')
    expect(confirmation).toHaveTextContent('KL01AB1002')
    expect(confirmation).toHaveTextContent('KL01AB1003')
    expect(confirmation).toHaveTextContent('7 spaces remaining')

    // Window list also reflects the updated 7 remaining spaces
    expect(
      screen.getByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*7 spaces remaining/i,
      }),
    ).toBeInTheDocument()
  })

  it('prevents booking when requested spaces exceed remaining capacity', async () => {
    const user = userEvent.setup()
    renderBookingFlow()

    await user.click(
      await screen.findByRole('button', { name: /Pampa Hilltop Parking/i }),
    )

    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    // Pampa Morning on Day +2 is seeded with 2 spaces remaining
    const morningWindow = await screen.findByRole('button', {
      name: /Morning \(06:00 – 12:00\).*2 spaces remaining/i,
    })
    await user.click(morningWindow)

    await user.type(screen.getByLabelText('Pilgrim Name'), 'Meera Krishnan')
    await user.type(screen.getByLabelText('Phone Number'), '9876543210')

    const spacesInput = screen.getByLabelText('Number of Spaces')
    await user.clear(spacesInput)
    await user.type(spacesInput, '3')

    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    expect(
      await screen.findByText('Only 2 space(s) remaining in this window.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Booking confirmation' }),
    ).not.toBeInTheDocument()
  })

  it('disables started, closed, and full windows so they cannot be selected', async () => {
    const user = userEvent.setup()
    renderBookingFlow()

    // Today (23 Dec at 10:30 AM): 00-06 is closed, 06-12 is already started
    const windowGroup = await screen.findByRole('group', {
      name: 'Parking time windows',
    })
    const startedButton = within(windowGroup).getByRole('button', {
      name: /Morning \(06:00 – 12:00\).*Already Started/i,
    })
    expect(startedButton).toBeDisabled()

    // Switch to Day +1 (24 Dec) where Morning (06:00 – 12:00) is full
    const dec24Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('24 Dec'))
    expect(dec24Button).toBeDefined()
    if (!dec24Button) return
    await user.click(dec24Button)

    const fullButton = await screen.findByRole('button', {
      name: /Morning \(06:00 – 12:00\).*Full/i,
    })
    expect(fullButton).toBeDisabled()
    expect(fullButton).toHaveTextContent('0 spaces remaining')

    // Attempting to click disabled button does not open the form
    await user.click(fullButton)
    expect(screen.queryByLabelText('Pilgrim Name')).not.toBeInTheDocument()
  })

  it('validates pilgrim name, phone number, and vehicle registration numbers before submission', async () => {
    const user = userEvent.setup()
    renderBookingFlow()

    const availableWindow = await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*Available/i,
    })
    await user.click(availableWindow)

    const spacesInput = screen.getByLabelText('Number of Spaces')
    await user.clear(spacesInput)
    await user.type(spacesInput, '2')

    // Enter invalid phone and duplicate/short vehicle registrations
    await user.type(screen.getByLabelText('Pilgrim Name'), 'A')
    await user.type(screen.getByLabelText('Phone Number'), '123')
    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL01',
    )
    await user.type(
      screen.getByLabelText('Vehicle 2 Registration Number'),
      'KL01',
    )

    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    expect(
      screen.getByText('Pilgrim name must be at least 2 characters.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Enter a valid 10 to 15 digit phone number.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Vehicle 2 registration number must be unique.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Booking confirmation' }),
    ).not.toBeInTheDocument()
  })

  it('handles API errors on initial load with retry and on booking submission', async () => {
    const user = userEvent.setup()
    configureMockApi({ failureRate: 1 })

    renderBookingFlow()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/Temporary network error/i)

    // Recover when retry succeeds
    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try Again' }))

    const availableWindow = await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*Available/i,
    })
    await user.click(availableWindow)

    await user.type(screen.getByLabelText('Pilgrim Name'), 'Ravi Varma')
    await user.type(screen.getByLabelText('Phone Number'), '9876543210')
    await user.type(
      screen.getByLabelText('Vehicle 1 Registration Number'),
      'KL07ZZ1234',
    )

    // Trigger API failure on submit
    configureMockApi({ failureRate: 1 })
    await user.click(
      screen.getByRole('button', { name: 'Confirm Parking Booking' }),
    )

    const submitAlert = await screen.findByRole('alert')
    expect(submitAlert).toHaveTextContent(/Temporary network error/i)
    // Form preserves user inputs so they can retry
    expect(screen.getByLabelText('Pilgrim Name')).toHaveValue('Ravi Varma')
  })
})
