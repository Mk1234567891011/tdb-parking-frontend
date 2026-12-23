import { NavLink } from 'react-router-dom'
import { useI18n } from '@/i18n/I18nContext'

export function Header() {
  const { language, setLanguage, t } = useI18n()

  const navItems = [
    { label: t.header.bookParking, to: '/' },
    { label: t.header.myBookings, to: '/bookings' },
  ]

  return (
    <header className="border-b border-stone-200 bg-tdb-maroon text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tdb-gold font-bold text-stone-950"
          >
            TDB
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight sm:text-lg">
              {t.header.boardName}
            </p>
            <p className="text-xs text-stone-200">{t.header.portalSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <nav
            aria-label={t.header.primaryNavLabel}
            className="flex items-center gap-2"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'text-stone-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div
            role="group"
            aria-label={t.header.languageSwitchLabel}
            className="inline-flex rounded-lg border border-white/25 bg-black/15 p-0.5"
          >
            <button
              type="button"
              lang="en"
              aria-pressed={language === 'en'}
              onClick={() => setLanguage('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                language === 'en'
                  ? 'bg-white text-tdb-maroon'
                  : 'text-stone-100 hover:bg-white/10'
              }`}
            >
              {t.header.english}
            </button>
            <button
              type="button"
              lang="ml"
              aria-pressed={language === 'ml'}
              onClick={() => setLanguage('ml')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                language === 'ml'
                  ? 'bg-white text-tdb-maroon'
                  : 'text-stone-100 hover:bg-white/10'
              }`}
            >
              {t.header.malayalam}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
