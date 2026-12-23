import { NavLink } from 'react-router-dom'
import type { RouteNavItem } from '@/types/parking'

const NAV_ITEMS: RouteNavItem[] = [
  { label: 'Book Parking', to: '/' },
  { label: 'My Bookings', to: '/bookings' },
]

export function Header() {
  return (
    <header className="border-b border-stone-200 bg-tdb-maroon text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-tdb-gold font-bold text-stone-950"
          >
            TDB
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight sm:text-lg">
              Travancore Devaswom Board
            </p>
            <p className="text-xs text-stone-200">
              Pilgrim Vehicle Parking Booking Portal
            </p>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-stone-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
