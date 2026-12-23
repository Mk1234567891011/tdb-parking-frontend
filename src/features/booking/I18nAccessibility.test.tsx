import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { appRoutes } from '@/app/router'
import { I18nProvider } from '@/i18n/I18nContext'
import { resetMockApi } from '@/services/mockApi'
import { formatDateIST, formatTimeIST } from '@/utils/formatters'

const FIXED_NOW = new Date('2026-12-23T05:00:00.000Z').getTime()

function renderPortal(initialEntry = '/') {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  })
  return render(
    <I18nProvider>
      <RouterProvider router={router} />
    </I18nProvider>,
  )
}

describe('P5 – Accessibility and Malayalam', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.lang = 'en'
    resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      failAfterBookingCommit: false,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  it('switches between English and Malayalam and updates document lang', async () => {
    const user = userEvent.setup()
    renderPortal('/')

    expect(document.documentElement.lang).toBe('en')
    expect(
      screen.getByText('Travancore Devaswom Board'),
    ).toBeInTheDocument()

    const mlButton = screen.getByRole('button', { name: 'മലയാളം' })
    await user.click(mlButton)

    expect(document.documentElement.lang).toBe('ml')
    expect(mlButton).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText('തിരുവിതാംകൂർ ദേവസ്വം ബോർഡ്'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '1. പാർക്കിംഗ് ഗ്രൗണ്ട് തിരഞ്ഞെടുക്കുക' }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation')).getByRole('link', {
        name: 'എന്റെ ബുക്കിംഗുകൾ',
      }),
    ).toBeInTheDocument()

    const enButton = screen.getByRole('button', { name: 'English' })
    await user.click(enButton)
    expect(document.documentElement.lang).toBe('en')
    expect(enButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('persists selected language across reloads', async () => {
    const user = userEvent.setup()
    const first = renderPortal('/')

    await user.click(screen.getByRole('button', { name: 'മലയാളം' }))
    expect(window.localStorage.getItem('tdb-parking-lang')).toBe('ml')

    first.unmount()

    renderPortal('/')
    expect(document.documentElement.lang).toBe('ml')
    expect(
      screen.getByText('തിരുവിതാംകൂർ ദേവസ്വം ബോർഡ്'),
    ).toBeInTheDocument()
  })

  it('formats dates and times in Asia/Kolkata according to selected language', () => {
    const iso = '2026-12-23T06:30:00.000Z' // 12:00 PM IST
    const enDate = formatDateIST(iso, 'en')
    const mlDate = formatDateIST(iso, 'ml')
    const enTime = formatTimeIST(iso, 'en')
    const mlTime = formatTimeIST(iso, 'ml')

    expect(enDate).toBe('23 Dec 2026')
    expect(enTime.toLowerCase()).toBe('12:00 pm ist')
    expect(mlDate).not.toBe(enDate)
    expect(mlTime).toContain('IST')
  })

  it('provides semantic landmarks, skip link, and accessible labels for every form field', async () => {
    const user = userEvent.setup()
    renderPortal('/?ground=pampa-hilltop&date=2026-12-25')

    expect(
      screen.getByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()

    await user.click(
      await screen.findByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
      }),
    )

    expect(screen.getByLabelText('Pilgrim Name')).toHaveAttribute('id')
    expect(screen.getByLabelText('Phone Number')).toHaveAttribute('id')
    expect(screen.getByLabelText('Vehicle Category')).toHaveAttribute('id')
    expect(screen.getByLabelText('Number of Spaces')).toHaveAttribute('id')
    expect(
      screen.getByLabelText('Vehicle 1 Registration Number'),
    ).toHaveAttribute('id')
  })

  it('completes the entire booking flow using only keyboard navigation, moves focus to confirmation, and announces via live region', async () => {
    const user = userEvent.setup()
    renderPortal('/')

    // Wait for grounds and windows to finish loading
    await screen.findByRole('button', { name: /Pampa Hilltop Parking/i })
    await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*Available/i,
    })

    // Tab until Pampa Hilltop Parking button receives focus, then activate with Enter
    const pampaBtn = screen.getByRole('button', {
      name: /Pampa Hilltop Parking/i,
    })
    while (document.activeElement !== pampaBtn) {
      await user.tab()
    }
    await user.keyboard('{Enter}')

    // Tab to an available window button and activate with Enter
    const afternoonBtn = await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*Available/i,
    })
    while (document.activeElement !== afternoonBtn) {
      await user.tab()
    }
    await user.keyboard('{Enter}')

    // Tab to Pilgrim Name and fill form via keyboard only
    const nameInput = screen.getByLabelText('Pilgrim Name')
    while (document.activeElement !== nameInput) {
      await user.tab()
    }
    await user.keyboard('Arjun Nair')

    await user.tab() // Phone Number
    await user.keyboard('9876543210')

    const vehicleInput = screen.getByLabelText('Vehicle 1 Registration Number')
    while (document.activeElement !== vehicleInput) {
      await user.tab()
    }
    await user.keyboard('KL01AB1234')

    const submitBtn = screen.getByRole('button', {
      name: 'Confirm Parking Booking',
    })
    while (document.activeElement !== submitBtn) {
      await user.tab()
    }
    await user.keyboard('{Enter}')

    // Verify confirmation, focus movement, and screen-reader live announcement
    const confirmationHeading = await screen.findByRole('heading', {
      name: /Reference: TDB-\d+/i,
    })
    expect(document.activeElement).toBe(confirmationHeading)

    const liveStatus = screen.getByRole('status')
    expect(liveStatus).toHaveTextContent(
      /Booking confirmed\. Reference TDB-\d+ at Pampa Hilltop Parking\./i,
    )
  })
})
