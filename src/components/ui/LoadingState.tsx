import { useI18n } from '@/i18n/I18nContext'

interface LoadingStateProps {
  message?: string
  variant?: 'default' | 'grounds' | 'windows' | 'bookings'
}

export function LoadingState({
  message,
  variant = 'default',
}: LoadingStateProps) {
  const { t } = useI18n()
  const label = message ?? t.common.loading

  if (variant === 'grounds' || variant === 'windows') {
    return (
      <div role="status" aria-live="polite" className="space-y-3">
        <span className="sr-only">{label}</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
            >
              <div className="motion-safe:animate-pulse space-y-3">
                <div className="h-5 w-2/3 rounded bg-tdb-sage" />
                <div className="h-3.5 w-1/2 rounded bg-stone-200" />
                <div className="h-3.5 w-1/3 rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'bookings') {
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <span className="sr-only">{label}</span>
        <div
          aria-hidden="true"
          className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
        >
          <div className="motion-safe:animate-pulse space-y-4">
            <div className="flex justify-between">
              <div className="h-4 w-28 rounded bg-tdb-sage" />
              <div className="h-5 w-20 rounded-full bg-stone-200" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="h-10 rounded bg-stone-200" />
              <div className="h-10 rounded bg-stone-200" />
              <div className="h-10 rounded bg-stone-200" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-5 text-sm text-tdb-muted shadow-xs"
    >
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-tdb-sage border-t-tdb-primary"
      />
      <span>{label}</span>
    </div>
  )
}
