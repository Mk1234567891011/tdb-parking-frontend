import { useI18n } from '@/i18n/I18nContext'
import type { ParkingWindowStatus } from '@/types/parking'

interface StatusBadgeProps {
  status: ParkingWindowStatus
}

const STATUS_STYLE: Record<ParkingWindowStatus, string> = {
  available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  full: 'bg-rose-100 text-rose-800 border-rose-200',
  started: 'bg-amber-100 text-amber-900 border-amber-200',
  closed: 'bg-stone-200 text-stone-700 border-stone-300',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useI18n()
  const label = t.bookingFlow.status[status]
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}
    >
      {label}
    </span>
  )
}
