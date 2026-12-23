import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  createMemoryRouter,
  RouterProvider,
  useLocation,
} from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as mockApi from '@/services/mockApi'
import type { ParkingWindow } from '@/types/parking'
import { ParkingBookingFlow } from './ParkingBookingFlow'

const FIXED_NOW = new Date(2026, 11, 23, 10, 30, 0, 0).getTime()

function LocationObserver({
  onLocation,
}: {
  onLocation: (search: string) => void
}) {
  const location = useLocation()
  onLocation(location.search)
  return null
}

function renderWithMemoryRouter(
  initialEntries: string[] = ['/'],
  onLocation: (search: string) => void = () => {},
) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <ParkingBookingFlow />
            <LocationObserver onLocation={onLocation} />
          </>
        ),
      },
    ],
    { initialEntries },
  )

  const utils = render(<RouterProvider router={router} />)
  return { ...utils, router }
}

describe('P2 – Shareable Filters', () => {
  beforeEach(() => {
    mockApi.resetMockApi({
      minLatencyMs: 0,
      maxLatencyMs: 0,
      failureRate: 0,
      now: () => FIXED_NOW,
      random: () => 0.5,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('restores selected ground and date when opening a shared URL', async () => {
    renderWithMemoryRouter(['/?ground=pampa-hilltop&date=2026-12-25'])

    const pampaButton = await screen.findByRole('button', {
      name: /Pampa Hilltop Parking/i,
    })
    expect(pampaButton).toHaveAttribute('aria-pressed', 'true')

    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toHaveAttribute('aria-pressed', 'true')

    // Pampa on 2026-12-25 has the 2-space and 10-space seeded windows
    expect(
      await screen.findByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
      }),
    ).toBeInTheDocument()
  })

  it('falls back to sensible defaults when URL parameters are invalid', async () => {
    const { router } = renderWithMemoryRouter([
      '/?ground=unknown-ground&date=1999-01-01',
    ])

    const nilakkalButton = await screen.findByRole('button', {
      name: /Nilakkal Base Parking/i,
    })
    expect(nilakkalButton).toHaveAttribute('aria-pressed', 'true')

    await waitFor(() => {
      expect(router.state.location.search).toBe(
        '?ground=nilakkal-p1&date=2026-12-23',
      )
    })
  })

  it('preserves selected ground and date across a simulated refresh', async () => {
    const user = userEvent.setup()
    let latestSearch = ''

    const firstRender = renderWithMemoryRouter(['/'], (s) => {
      latestSearch = s
    })

    await user.click(
      await screen.findByRole('button', {
        name: /Erumely Devaswom Transit Ground/i,
      }),
    )

    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    expect(latestSearch).toBe('?ground=erumely-ground&date=2026-12-25')

    // Unmount and remount at the captured URL to simulate browser refresh
    firstRender.unmount()
    renderWithMemoryRouter([`/${latestSearch}`])

    const erumelyButton = await screen.findByRole('button', {
      name: /Erumely Devaswom Transit Ground/i,
    })
    expect(erumelyButton).toHaveAttribute('aria-pressed', 'true')

    const restoredDec25 = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(restoredDec25).toHaveAttribute('aria-pressed', 'true')
  })

  it('supports browser back and forward navigation', async () => {
    const user = userEvent.setup()
    const { router } = renderWithMemoryRouter(['/'])

    // Wait for initial default (nilakkal-p1, 2026-12-23)
    const nilakkalButton = await screen.findByRole('button', {
      name: /Nilakkal Base Parking/i,
    })
    expect(nilakkalButton).toHaveAttribute('aria-pressed', 'true')

    // Navigate 1: select Pampa
    await user.click(
      screen.getByRole('button', { name: /Pampa Hilltop Parking/i }),
    )
    // Navigate 2: select 25 Dec
    const dec25Button = screen
      .getAllByRole('button')
      .find((btn) => btn.textContent?.includes('25 Dec'))
    expect(dec25Button).toBeDefined()
    if (!dec25Button) return
    await user.click(dec25Button)

    expect(router.state.location.search).toBe(
      '?ground=pampa-hilltop&date=2026-12-25',
    )

    // Browser Back -> (pampa-hilltop, 2026-12-23)
    await act(async () => {
      await router.navigate(-1)
    })
    expect(router.state.location.search).toBe(
      '?ground=pampa-hilltop&date=2026-12-23',
    )
    expect(
      screen.getByRole('button', { name: /Pampa Hilltop Parking/i }),
    ).toHaveAttribute('aria-pressed', 'true')

    // Browser Back -> (nilakkal-p1, 2026-12-23)
    await act(async () => {
      await router.navigate(-1)
    })
    expect(router.state.location.search).toBe(
      '?ground=nilakkal-p1&date=2026-12-23',
    )
    expect(
      screen.getByRole('button', { name: /Nilakkal Base Parking/i }),
    ).toHaveAttribute('aria-pressed', 'true')

    // Browser Forward -> (pampa-hilltop, 2026-12-23)
    await act(async () => {
      await router.navigate(1)
    })
    expect(router.state.location.search).toBe(
      '?ground=pampa-hilltop&date=2026-12-23',
    )
    expect(
      screen.getByRole('button', { name: /Pampa Hilltop Parking/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('prevents a deliberately slow earlier request from overwriting the latest selection', async () => {
    const user = userEvent.setup()

    let resolveSlowRequest: ((value: ParkingWindow[]) => void) | null = null
    const slowPromise = new Promise<ParkingWindow[]>((resolve) => {
      resolveSlowRequest = resolve
    })

    const realGetParkingWindows = mockApi.getParkingWindows
    const spy = vi
      .spyOn(mockApi, 'getParkingWindows')
      .mockImplementation((params) => {
        if (params?.groundId === 'nilakkal-p1') {
          return slowPromise
        }
        return realGetParkingWindows(params)
      })

    renderWithMemoryRouter(['/'])

    // Initial load fires slow request for nilakkal-p1; switch rapidly to pampa-hilltop
    const pampaButton = await screen.findByRole('button', {
      name: /Pampa Hilltop Parking/i,
    })
    await user.click(pampaButton)

    // Pampa's fast response renders immediately (Pampa Afternoon on 23 Dec has 10 spaces = 25% of 40? No, dayOffset=0 is 75% booked -> 10 remaining)
    const pampaAfternoon = await screen.findByRole('button', {
      name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
    })
    expect(pampaAfternoon).toBeInTheDocument()

    // Now resolve the stale earlier nilakkal-p1 request with distinct data (99 spaces)
    await act(async () => {
      resolveSlowRequest?.([
        {
          id: 'stale-nilakkal-slot',
          groundId: 'nilakkal-p1',
          date: '2026-12-23',
          label: 'Stale Nilakkal Window',
          startTime: new Date(2026, 11, 23, 12, 0).toISOString(),
          endTime: new Date(2026, 11, 23, 18, 0).toISOString(),
          totalCapacity: 120,
          bookedCount: 21,
          availableSlots: 99,
          feeInr: 150,
          status: 'available',
        },
      ])
    })

    // Stale response must NOT overwrite Pampa's windows
    expect(screen.queryByText('Stale Nilakkal Window')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: /Afternoon \(12:00 – 18:00\).*10 spaces remaining/i,
      }),
    ).toBeInTheDocument()
    expect(spy).toHaveBeenCalled()
  })
})
