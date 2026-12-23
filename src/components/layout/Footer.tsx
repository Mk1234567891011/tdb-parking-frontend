import { useI18n } from '@/i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()

  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-stone-600 sm:flex-row sm:px-6">
        <p>{t.footer.brand}</p>
        <p>{t.footer.tagline}</p>
      </div>
    </footer>
  )
}
