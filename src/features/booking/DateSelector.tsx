import { useI18n } from '@/i18n/I18nContext'
import { formatDateLabel } from '@/utils/formatters'

interface DateSelectorProps {
  dates: string[]
  selectedDate: string
  onSelect: (date: string) => void
}

export function DateSelector({
  dates,
  selectedDate,
  onSelect,
}: DateSelectorProps) {
  const { language, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t.bookingFlow.step2}
      className="flex snap-x gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible sm:pb-0 lg:grid-cols-7"
    >
      {dates.map((dateKey, index) => {
        const isSelected = dateKey === selectedDate
        const label = formatDateLabel(dateKey, language)
        const parts = label.split(',')
        const weekday = parts[0] ?? label
        const datePart = parts.slice(1).join(',').trim() || dateKey

        return (
          <button
            key={dateKey}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(dateKey)}
            className={`flex min-h-[52px] min-w-[92px] shrink-0 snap-start flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-primary sm:min-w-0 ${
              isSelected
                ? 'border-tdb-primary bg-tdb-primary text-white shadow-sm'
                : 'border-stone-200 bg-white/95 text-tdb-ink hover:-translate-y-0.5 hover:border-tdb-gold/70 hover:bg-tdb-sage/45'
            }`}
          >
            <span className="text-xs font-semibold">
              {index === 0 ? t.bookingFlow.today : weekday}
            </span>
            <span
              className={`mt-0.5 text-xs ${
                isSelected ? 'text-stone-100' : 'text-stone-600'
              }`}
            >
              {datePart}
            </span>
          </button>
        )
      })}
    </div>
  )
}
