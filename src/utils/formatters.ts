import type { VehicleCategory } from '@/types/parking'

const VEHICLE_CATEGORY_LABELS: Record<VehicleCategory, string> = {
  'two-wheeler': 'Two-Wheeler',
  car: 'Car',
  suv: 'SUV / MUV',
  bus: 'Bus',
  heavy: 'Heavy Vehicle',
}

export function formatVehicleCategory(category: VehicleCategory): string {
  return VEHICLE_CATEGORY_LABELS[category]
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} – ${formatTime(endIso)}`
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getNextSevenDates(nowMs: number = Date.now()): string[] {
  const base = new Date(nowMs)
  base.setHours(0, 0, 0, 0)

  const dates: string[] = []
  for (let offset = 0; offset < 7; offset++) {
    const day = new Date(base)
    day.setDate(base.getDate() + offset)
    dates.push(formatDateKey(day))
  }
  return dates
}

export function formatDateLabel(dateKey: string): string {
  const parts = dateKey.split('-')
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  const date = new Date(year, month - 1, day)

  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}
