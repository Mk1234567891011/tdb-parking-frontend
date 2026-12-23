import { useI18n } from '@/i18n/I18nContext'

interface ErrorBannerProps {
  message: string
  onRetry?: () => void
  retryLabel?: string
}

export function ErrorBanner({
  message,
  onRetry,
  retryLabel,
}: ErrorBannerProps) {
  const { t } = useI18n()

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-medium">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center justify-center rounded-md border border-rose-400 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          {retryLabel ?? t.common.tryAgain}
        </button>
      ) : null}
    </div>
  )
}
