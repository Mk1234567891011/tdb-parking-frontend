import { useI18n } from '@/i18n/I18nContext'

interface LoadingStateProps {
  message?: string
}

export function LoadingState({ message }: LoadingStateProps) {
  const { t } = useI18n()

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-tdb-maroon"
      />
      <span>{message ?? t.common.loading}</span>
    </div>
  )
}
