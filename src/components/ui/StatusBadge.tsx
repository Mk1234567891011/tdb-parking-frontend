import type { ParkingWindowStatus } from '@/types/parking'

interface StatusBadgeProps {
  status: ParkingWindowStatus
}

const STATUS_CONFIG: Record<
  ParkingWindowStatus,
  { label: string; className: string }
> = {
  available: {
    label: 'Available',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  full: {
    label: 'Full',
    className: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  started: {
    label: 'Already Started',
    className: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  closed: {
    label: 'Closed',
    className: 'bg-stone-200 text-stone-700 border-stone-300',
  },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  )
}
