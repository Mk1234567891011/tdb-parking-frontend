import { Outlet } from 'react-router-dom'
import { useI18n } from '@/i18n/I18nContext'
import { Footer } from './Footer'
import { Header } from './Header'

export function MainLayout() {
  const { t } = useI18n()

  return (
    <div className="flex min-h-screen flex-col bg-tdb-cream text-stone-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-tdb-maroon focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t.skipToMain}
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
