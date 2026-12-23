import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { appRoutes } from './router'

function renderAtRoute(initialEntry: string) {
  const memoryRouter = createMemoryRouter(appRoutes, {
    initialEntries: [initialEntry],
  })
  return render(<RouterProvider router={memoryRouter} />)
}

describe('App routing shell', () => {
  it('renders the Travancore Devaswom Board portal header and home page', () => {
    renderAtRoute('/')

    expect(screen.getByText('Travancore Devaswom Board')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Pilgrim Vehicle Parking Portal' }),
    ).toBeInTheDocument()
  })

  it('renders the not found page for unknown routes', () => {
    renderAtRoute('/unknown-route')

    expect(
      screen.getByRole('heading', { name: 'Page Not Found' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Return to Home' }),
    ).toHaveAttribute('href', '/')
  })
})
