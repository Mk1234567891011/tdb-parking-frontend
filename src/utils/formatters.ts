import type { Language } from '@/i18n/translations'
import type { VehicleCategory } from '@/types/parking'

export const APP_TIMEZONE = 'Asia/Kolkata'

const VEHICLE_CATEGORY_LABELS: Record<
  Language,
  Record<VehicleCategory, string>
> = {
  en: {
    'two-wheeler': 'Two-Wheeler',
    car: 'Car',
    suv: 'SUV / MUV',
    bus: 'Bus',
    heavy: 'Heavy Vehicle',
  },
  ml: {
    'two-wheeler': 'ഇരുചക്ര വാഹനം',
    car: 'കാർ',
    suv: 'എസ്‌യുവി / എംയുവി',
    bus: 'ബസ്',
    heavy: 'ഹെവി വാഹനം',
  },
}

function getLocale(language: Language): string {
  return language === 'ml' ? 'ml-IN' : 'en-IN'
}

export function formatVehicleCategory(
  category: VehicleCategory,
  language: Language = 'en',
): string {
  return VEHICLE_CATEGORY_LABELS[language][category]
}

export function formatTime(
  isoString: string,
  language: Language = 'en',
): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString(getLocale(language), {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: APP_TIMEZONE,
  })
}

export function formatTimeIST(
  isoString: string,
  language: Language = 'en',
): string {
  return `${formatTime(isoString, language)} IST`
}

export function formatTimeRange(
  startIso: string,
  endIso: string,
  language: Language = 'en',
): string {
  return `${formatTime(startIso, language)} – ${formatTime(endIso, language)}`
}

export function formatDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: APP_TIMEZONE,
  }).formatToParts(date)

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970'
  const month = parts.find((p) => p.type === 'month')?.value ?? '01'
  const day = parts.find((p) => p.type === 'day')?.value ?? '01'
  return `${year}-${month}-${day}`
}

export function getNextSevenDates(nowMs: number = Date.now()): string[] {
  const base = new Date(nowMs)
  const dates: string[] = []
  for (let offset = 0; offset < 7; offset++) {
    const day = new Date(base.getTime() + offset * 24 * 60 * 60 * 1000)
    dates.push(formatDateKey(day))
  }
  return dates
}

export function formatDateLabel(
  dateKey: string,
  language: Language = 'en',
): string {
  const parts = dateKey.split('-')
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  // Use midday UTC so Asia/Kolkata (+05:30) stays on the exact calendar date
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))

  return date.toLocaleDateString(getLocale(language), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: APP_TIMEZONE,
  })
}

export function formatDateIST(
  dateKeyOrIso: string,
  language: Language = 'en',
): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateKeyOrIso)
    ? new Date(`${dateKeyOrIso}T12:00:00Z`)
    : new Date(dateKeyOrIso)

  return date.toLocaleDateString(getLocale(language), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: APP_TIMEZONE,
  })
}
