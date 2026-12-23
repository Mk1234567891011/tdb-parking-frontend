import { NavLink } from 'react-router-dom'
import { useI18n } from '@/i18n/I18nContext'

export function Header() {
  const { language, setLanguage, t } = useI18n()

  const navItems = [
    { label: t.header.bookParking, to: '/' },
    { label: t.header.myBookings, to: '/bookings' },
  ]

  return (
    <header className="border-b-2 border-tdb-gold/70 bg-tdb-primary text-white shadow-sm print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-tdb-gold/50 bg-tdb-primary-dark text-tdb-gold shadow-xs"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3v2m0 0c-3.5 2-5.5 5-5.5 8.5V19h11v-5.5C17.5 10 15.5 7 12 5Zm-7 14h14M9 19v-3a3 3 0 0 1 6 0v3"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold leading-snug tracking-tight text-white sm:text-lg">
              {t.header.boardName}
            </p>
            <p className="text-xs leading-snug text-tdb-sage/90">
              {t.header.portalSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <nav
            aria-label={t.header.primaryNavLabel}
            className="flex items-center gap-1.5"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `inline-flex min-h-[40px] items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'bg-white text-tdb-primary shadow-xs'
                      : 'text-tdb-sage hover:bg-white/10 hover:text-white'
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
            className="inline-flex rounded-lg border border-white/25 bg-tdb-primary-dark/70 p-0.5"
          >
            <button
              type="button"
              lang="en"
              aria-pressed={language === 'en'}
              onClick={() => setLanguage('en')}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                language === 'en'
                  ? 'bg-tdb-gold text-tdb-ink'
                  : 'text-tdb-sage hover:bg-white/10 hover:text-white'
              }`}
            >
              {t.header.english}
            </button>
            <button
              type="button"
              lang="ml"
              aria-pressed={language === 'ml'}
              onClick={() => setLanguage('ml')}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                language === 'ml'
                  ? 'bg-tdb-gold text-tdb-ink'
                  : 'text-tdb-sage hover:bg-white/10 hover:text-white'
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
