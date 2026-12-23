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
      className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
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
            className={`flex flex-col items-center rounded-lg border px-3 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tdb-maroon ${
              isSelected
                ? 'border-tdb-maroon bg-tdb-maroon text-white'
                : 'border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50'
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
