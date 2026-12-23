import { useState } from 'react'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { LoadingState } from '@/components/ui/LoadingState'
import { useI18n } from '@/i18n/I18nContext'
import type { ParkingGround, VehicleCategory } from '@/types/parking'
import { formatVehicleCategory } from '@/utils/formatters'

interface GroundSelectorProps {
  grounds: ParkingGround[]
  selectedGroundId: string | null
  isLoading: boolean
  error: string | null
  onSelect: (groundId: string) => void
  onRetry: () => void
}

const VEHICLE_FILTERS: readonly ('all' | VehicleCategory)[] = [
  'all',
  'two-wheeler',
  'car',
  'suv',
  'bus',
  'heavy',
]

export function GroundSelector({
  grounds,
  selectedGroundId,
  isLoading,
  error,
  onSelect,
  onRetry,
}: GroundSelectorProps) {
  const { language, t } = useI18n()
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const [vehicleFilter, setVehicleFilter] = useState<'all' | VehicleCategory>(
    'all',
  )

  if (isLoading) {
    return (
      <LoadingState
        variant="grounds"
        message={t.bookingFlow.loadingGrounds}
      />
    )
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

  const filteredGrounds =
    vehicleFilter === 'all'
      ? grounds
      : grounds.filter((g) => g.supportedCategories.includes(vehicleFilter))

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label={t.bookingFlow.vehicleFilterLabel}
        className="flex flex-wrap items-center gap-2"
      >
        {VEHICLE_FILTERS.map((cat) => {
          const isActive = vehicleFilter === cat
          const label =
            cat === 'all'
              ? t.bookingFlow.vehicleFilterAll
              : formatVehicleCategory(cat, language)
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => setVehicleFilter(cat)}
              className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold transition-all active:scale-[0.97] ${
                isActive
                  ? 'border-tdb-primary bg-tdb-primary text-white shadow-xs'
                  : 'border-stone-300 bg-white/95 text-tdb-ink hover:border-tdb-gold hover:bg-tdb-sage/50'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div
        role="group"
        aria-label={t.bookingFlow.step1}
        className="grid gap-4 sm:grid-cols-2"
      >
        {filteredGrounds.map((ground) => {
          const isSelected = ground.id === selectedGroundId
          const showImage = Boolean(ground.imageUrl && !failedImages[ground.id])

          return (
            <button
              key={ground.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(ground.id)}
              className={`animate-fade-in-up group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-primary ${
                isSelected
                  ? 'border-tdb-primary bg-tdb-sage/70 shadow-md ring-2 ring-tdb-primary/25'
                  : 'border-stone-200/90 bg-white/95 hover:-translate-y-0.5 hover:border-tdb-gold/80 hover:shadow-md'
              }`}
            >
              {showImage ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-tdb-sage">
                  <img
                    src={ground.imageUrl}
                    alt={ground.imageAlt ?? ground.name}
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [ground.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-tdb-ink/50 via-transparent to-transparent"
                  />
                  {isSelected ? (
                    <span className="absolute right-3 top-3 rounded-full bg-tdb-gold px-2.5 py-0.5 text-xs font-bold text-tdb-ink shadow-xs">
                      {t.bookingFlow.selectedBadge}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-1 flex-col items-start p-4">
                <div className="flex w-full items-start justify-between gap-2">
                  <span className="text-base font-bold text-tdb-ink">
                    {ground.name}
                  </span>
                  {!showImage && isSelected ? (
                    <span className="shrink-0 rounded-full bg-tdb-primary px-2.5 py-0.5 text-xs font-medium text-white">
                      {t.bookingFlow.selectedBadge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-tdb-muted">
                  {ground.location} &middot;{' '}
                  {t.bookingFlow.distanceFromTemple(ground.distanceFromTempleKm)}
                </p>
                <p className="mt-2 text-xs font-semibold text-tdb-ink">
                  {t.bookingFlow.totalCapacity(ground.totalCapacity)}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {ground.supportedCategories.map((category) => (
                    <span
                      key={category}
                      className="rounded-md bg-tdb-sage px-2 py-0.5 text-[11px] font-medium text-tdb-primary-dark"
                    >
                      {formatVehicleCategory(category, language)}
                    </span>
                  ))}
                </div>
                {ground.amenities.length > 0 ? (
                  <div className="mt-2.5 flex w-full flex-wrap gap-1.5 border-t border-stone-200/70 pt-2.5">
                    {ground.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-tdb-muted"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
