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
  return (
    <div
      role="group"
      aria-label="Select parking date"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
    >
      {dates.map((dateKey, index) => {
        const isSelected = dateKey === selectedDate
        const label = formatDateLabel(dateKey)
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
              {index === 0 ? 'Today' : label.split(',')[0]}
            </span>
            <span
              className={`mt-0.5 text-xs ${
                isSelected ? 'text-stone-100' : 'text-stone-500'
              }`}
            >
              {label.split(',').slice(1).join(',').trim() || dateKey}
            </span>
          </button>
        )
      })}
    </div>
  )
}
