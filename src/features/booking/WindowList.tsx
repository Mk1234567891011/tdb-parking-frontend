import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { LoadingState } from '@/components/ui/LoadingState'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useI18n } from '@/i18n/I18nContext'
import type { ParkingWindow } from '@/types/parking'
import { formatTime, formatTimeRange } from '@/utils/formatters'

interface WindowListProps {
  windows: ParkingWindow[]
  selectedWindowId: string | null
  isLoading: boolean
  error: string | null
  onSelect: (window: ParkingWindow) => void
  onRetry: () => void
}

export function WindowList({
  windows,
  selectedWindowId,
  isLoading,
  error,
  onSelect,
  onRetry,
}: WindowListProps) {
  const { language, t } = useI18n()

  if (isLoading) {
    return (
      <LoadingState
        variant="windows"
        message={t.bookingFlow.loadingWindows}
      />
    )
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />
  }

  if (windows.length === 0) {
    return (
      <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600">
        {t.bookingFlow.noWindows}
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label="Parking time windows"
      className="grid gap-3 sm:grid-cols-2"
    >
      {windows.map((win) => {
        const isValid = win.status === 'available' && win.availableSlots > 0
        const isSelected = win.id === selectedWindowId

        return (
          <button
            key={win.id}
            type="button"
            disabled={!isValid}
            aria-pressed={isSelected}
            onClick={() => {
              if (isValid) {
                onSelect(win)
              }
            }}
            className={`animate-fade-in-up flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-primary ${
              !isValid
                ? 'cursor-not-allowed border-stone-200 bg-stone-100/80 opacity-75'
                : isSelected
                  ? 'border-tdb-primary bg-tdb-sage/65 shadow-sm ring-2 ring-tdb-primary/20'
                  : 'border-stone-200 bg-white/95 hover:-translate-y-0.5 hover:border-tdb-gold/70 hover:shadow-sm active:scale-[0.99]'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  {win.label}
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  {t.bookingFlow.startsAt(formatTime(win.startTime, language))}{' '}
                  &middot; {formatTimeRange(win.startTime, win.endTime, language)}
                </p>
              </div>
              <StatusBadge status={win.status} />
            </div>

            <div className="mt-4 w-full space-y-2 border-t border-stone-200/70 pt-3">
              <div
                aria-hidden="true"
                className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    win.availableSlots === 0
                      ? 'bg-rose-500'
                      : win.availableSlots <= 5
                        ? 'bg-amber-500'
                        : 'bg-tdb-secondary'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.round((win.availableSlots / Math.max(1, win.totalCapacity)) * 100))}%`,
                  }}
                />
              </div>

              <div className="flex w-full items-center justify-between text-xs">
                <span
                  className={`font-semibold ${
                    win.availableSlots === 0
                      ? 'text-rose-700'
                      : win.availableSlots <= 5
                        ? 'text-amber-800'
                        : 'text-emerald-800'
                  }`}
                >
                  {t.bookingFlow.spacesRemaining(win.availableSlots)}
                </span>
                <span className="font-medium text-stone-700">
                  {t.bookingFlow.feePerSpace(win.feeInr)}
                </span>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
