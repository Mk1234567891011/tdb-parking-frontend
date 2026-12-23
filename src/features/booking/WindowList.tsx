import { useState } from 'react'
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

function getSlotPeriodIcon(startIso: string): string {
  const hour = new Date(startIso).getHours()
  if (hour < 6) return '🌙'
  if (hour < 12) return '🌅'
  if (hour < 18) return '☀️'
  return '🪔'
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
  const [showAvailableOnly, setShowAvailableOnly] = useState(false)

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

  const availableCount = windows.filter(
    (w) => w.status === 'available' && w.availableSlots > 0,
  ).length

  const visibleWindows = showAvailableOnly
    ? windows.filter((w) => w.status === 'available' && w.availableSlots > 0)
    : windows

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200/90 bg-white/85 px-4 py-2.5 text-xs">
        <p className="font-semibold text-tdb-ink">
          {t.bookingFlow.windowsAvailableSummary(availableCount, windows.length)}
        </p>
        <button
          type="button"
          aria-pressed={showAvailableOnly}
          onClick={() => setShowAvailableOnly((prev) => !prev)}
          className={`min-h-[32px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
            showAvailableOnly
              ? 'border-tdb-primary bg-tdb-primary text-white'
              : 'border-stone-300 bg-white text-tdb-ink hover:border-tdb-gold hover:bg-tdb-sage/40'
          }`}
        >
          {t.bookingFlow.availableOnlyFilter}
        </button>
      </div>

      {visibleWindows.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-5 text-sm text-tdb-muted">
          {t.bookingFlow.noAvailableWindows}
        </div>
      ) : (
        <div
          role="group"
          aria-label="Parking time windows"
          className="grid gap-3 sm:grid-cols-2"
        >
          {visibleWindows.map((win) => {
            const isValid = win.status === 'available' && win.availableSlots > 0
            const isSelected = win.id === selectedWindowId
            const remainingPct = Math.min(
              100,
              Math.round(
                (win.availableSlots / Math.max(1, win.totalCapacity)) * 100,
              ),
            )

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
                className={`animate-fade-in-up flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-primary ${
                  !isValid
                    ? 'cursor-not-allowed border-stone-200 bg-stone-100/80 opacity-70'
                    : isSelected
                      ? 'border-tdb-primary bg-tdb-sage/70 shadow-md ring-2 ring-tdb-primary/25'
                      : 'border-stone-200/90 bg-white/95 hover:-translate-y-0.5 hover:border-tdb-gold/80 hover:shadow-sm active:scale-[0.99]'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tdb-ivory text-base shadow-2xs ring-1 ring-stone-200/70"
                    >
                      {getSlotPeriodIcon(win.startTime)}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-tdb-ink">
                        {win.label}
                      </p>
                      <p className="mt-0.5 text-xs text-tdb-muted">
                        {t.bookingFlow.startsAt(
                          formatTime(win.startTime, language),
                        )}{' '}
                        &middot;{' '}
                        {formatTimeRange(win.startTime, win.endTime, language)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={win.status} />
                    {isSelected ? (
                      <span className="rounded-full bg-tdb-primary px-2 py-0.5 text-[10px] font-bold text-white">
                        {t.bookingFlow.selectedBadge}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 w-full space-y-2 border-t border-stone-200/70 pt-3">
                  <div
                    aria-hidden="true"
                    className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        win.availableSlots === 0
                          ? 'bg-rose-500'
                          : win.availableSlots <= 5
                            ? 'bg-amber-500'
                            : 'bg-tdb-secondary'
                      }`}
                      style={{ width: `${remainingPct}%` }}
                    />
                  </div>

                  <div className="flex w-full items-center justify-between text-xs">
                    <span
                      className={`font-semibold tabular-nums ${
                        win.availableSlots === 0
                          ? 'text-rose-700'
                          : win.availableSlots <= 5
                            ? 'text-amber-800'
                            : 'text-emerald-800'
                      }`}
                    >
                      {t.bookingFlow.spacesRemaining(win.availableSlots)}
                    </span>
                    <span className="rounded-md bg-tdb-ivory px-2 py-0.5 font-bold tabular-nums text-tdb-ink">
                      {t.bookingFlow.feePerSpace(win.feeInr)}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
