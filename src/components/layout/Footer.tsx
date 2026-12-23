import { useI18n } from '@/i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="border-t border-stone-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-tdb-muted sm:flex-row sm:px-6 sm:text-left">
        <p className="font-medium text-tdb-ink">{t.footer.brand}</p>
        <p>{t.footer.tagline}</p>
      </div>
    </footer>
  )
}
