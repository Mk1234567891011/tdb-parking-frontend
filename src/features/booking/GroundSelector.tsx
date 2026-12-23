import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { LoadingState } from '@/components/ui/LoadingState'
import { useI18n } from '@/i18n/I18nContext'
import type { ParkingGround } from '@/types/parking'
import { formatVehicleCategory } from '@/utils/formatters'

interface GroundSelectorProps {
  grounds: ParkingGround[]
  selectedGroundId: string | null
  isLoading: boolean
  error: string | null
  onSelect: (groundId: string) => void
  onRetry: () => void
}

export function GroundSelector({
  grounds,
  selectedGroundId,
  isLoading,
  error,
  onSelect,
  onRetry,
}: GroundSelectorProps) {
  const { language, t } = useI18n()

  if (isLoading) {
    return <LoadingState message={t.bookingFlow.loadingGrounds} />
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />
  }

  if (grounds.length === 0) {
    return (
      <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600">
        {t.bookingFlow.noGrounds}
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label={t.bookingFlow.step1}
      className="grid gap-3 sm:grid-cols-2"
    >
      {grounds.map((ground) => {
        const isSelected = ground.id === selectedGroundId
        return (
          <button
            key={ground.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(ground.id)}
            className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-maroon ${
              isSelected
                ? 'border-tdb-maroon bg-tdb-maroon/5 ring-2 ring-tdb-maroon/20'
                : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span className="text-base font-semibold text-stone-900">
                {ground.name}
              </span>
              {isSelected ? (
                <span className="shrink-0 rounded-full bg-tdb-maroon px-2 py-0.5 text-xs font-medium text-white">
                  {t.bookingFlow.selectedBadge}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-stone-600">
              {ground.location} &middot;{' '}
              {t.bookingFlow.distanceFromTemple(ground.distanceFromTempleKm)}
            </p>
            <p className="mt-2 text-xs font-medium text-stone-700">
              {t.bookingFlow.totalCapacity(ground.totalCapacity)}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ground.supportedCategories.map((category) => (
                <span
                  key={category}
                  className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                >
                  {formatVehicleCategory(category, language)}
                </span>
              ))}
            </div>
          </button>
        )
      })}
    </div>
  )
}
