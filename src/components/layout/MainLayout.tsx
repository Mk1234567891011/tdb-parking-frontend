import { Outlet } from 'react-router-dom'
import { useI18n } from '@/i18n/I18nContext'
import { Footer } from './Footer'
import { Header } from './Header'

export function MainLayout() {
  const { t } = useI18n()

  return (
    <div className="relative flex min-h-screen flex-col text-tdb-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[url('/images/devaswom-hero.jpg')] bg-cover bg-center opacity-[0.045] print:hidden"
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-tdb-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t.skipToMain}
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
