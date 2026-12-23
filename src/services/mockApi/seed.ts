import type {
  Booking,
  ParkingGround,
  ParkingWindow,
  ParkingWindowStatus,
} from '@/types/parking'

export const SEEDED_GROUNDS: readonly ParkingGround[] = [
  {
    id: 'nilakkal-p1',
    name: 'Nilakkal Base Parking — Zone A',
    location: 'Nilakkal, Pathanamthitta',
    distanceFromTempleKm: 20,
    supportedCategories: ['two-wheeler', 'car', 'suv', 'bus', 'heavy'],
    totalCapacity: 120,
    amenities: ['Drinking Water', 'Restrooms', '24x7 Security', 'KSRTC Shuttle'],
    imageUrl: '/images/ground-nilakkal.jpg',
    imageAlt: 'Shaded pilgrim parking bays surrounded by Kerala greenery at Nilakkal',
    isActive: true,
  },
  {
    id: 'nilakkal-p2',
    name: 'Nilakkal Heavy Vehicle Bay — Zone B',
    location: 'Nilakkal, Pathanamthitta',
    distanceFromTempleKm: 21,
    supportedCategories: ['suv', 'bus', 'heavy'],
    totalCapacity: 60,
    amenities: ['Floodlighting', 'Restrooms', 'Driver Lounge'],
    imageUrl: '/images/ground-nilakkal.jpg',
    imageAlt: 'Organized heavy vehicle parking zone at Nilakkal',
    isActive: true,
  },
  {
    id: 'pampa-hilltop',
    name: 'Pampa Hilltop Parking',
    location: 'Pampa Triveni, Pathanamthitta',
    distanceFromTempleKm: 4.5,
    supportedCategories: ['two-wheeler', 'car', 'suv'],
    totalCapacity: 40,
    amenities: ['Drinking Water', 'CCTV', 'First Aid'],
    imageUrl: '/images/ground-pampa.jpg',
    imageAlt: 'Scenic hilltop parking bay overlooking misty Western Ghats hills',
    isActive: true,
  },
  {
    id: 'erumely-ground',
    name: 'Erumely Devaswom Transit Ground',
    location: 'Erumely, Kottayam',
    distanceFromTempleKm: 48,
    supportedCategories: ['two-wheeler', 'car', 'suv', 'bus'],
    totalCapacity: 80,
    amenities: ['Drinking Water', 'Restrooms', 'Pilgrim Shelter'],
    imageUrl: '/images/ground-erumely.jpg',
    imageAlt: 'Devaswom transit parking ground with traditional Kerala pilgrim shelter',
    isActive: true,
  },
]

interface WindowSlotTemplate {
  suffix: string
  label: string
  startHour: number
  endHour: number
  feeInr: number
}

const WINDOW_SLOTS: readonly WindowSlotTemplate[] = [
  {
    suffix: '00-06',
    label: 'Early Morning (00:00 – 06:00)',
    startHour: 0,
    endHour: 6,
    feeInr: 100,
  },
  {
    suffix: '06-12',
    label: 'Morning (06:00 – 12:00)',
    startHour: 6,
    endHour: 12,
    feeInr: 150,
  },
  {
    suffix: '12-18',
    label: 'Afternoon (12:00 – 18:00)',
    startHour: 12,
    endHour: 18,
    feeInr: 150,
  },
  {
    suffix: '18-24',
    label: 'Evening (18:00 – 24:00)',
    startHour: 18,
    endHour: 24,
    feeInr: 120,
  },
]

const DAYS_TO_GENERATE = 7

function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function computeWindowStatus(
  startTimeIso: string,
  endTimeIso: string,
  bookedCount: number,
  totalCapacity: number,
  nowMs: number,
): ParkingWindowStatus {
  const startMs = Date.parse(startTimeIso)
  const endMs = Date.parse(endTimeIso)

  if (nowMs >= endMs) {
    return 'closed'
  }
  if (nowMs >= startMs) {
    return 'started'
  }
  if (bookedCount >= totalCapacity) {
    return 'full'
  }
  return 'available'
}

function getInitialBookedCount(
  ground: ParkingGround,
  dayOffset: number,
  slotIndex: number,
): number {
  // Ensure deterministic full windows on upcoming days
  if (dayOffset === 1 && slotIndex === 1) {
    return ground.totalCapacity
  }
  if (ground.id === 'pampa-hilltop' && dayOffset === 2 && slotIndex === 1) {
    return Math.max(0, ground.totalCapacity - 2)
  }
  if (ground.id === 'pampa-hilltop' && dayOffset === 2 && slotIndex === 2) {
    return Math.max(0, ground.totalCapacity - 10)
  }
  if (dayOffset === 0) {
    return Math.floor(ground.totalCapacity * 0.75)
  }
  if (dayOffset === 1) {
    return Math.floor(ground.totalCapacity * 0.5)
  }
  return Math.floor(ground.totalCapacity * 0.2)
}

export interface SeedState {
  grounds: Map<string, ParkingGround>
  windows: Map<string, ParkingWindow>
  bookings: Map<string, Booking>
  idempotencyRecords: Map<string, Booking>
}

export function createSeedState(nowMs: number): SeedState {
  const grounds = new Map<string, ParkingGround>()
  const windows = new Map<string, ParkingWindow>()
  const bookings = new Map<string, Booking>()
  const idempotencyRecords = new Map<string, Booking>()

  const baseDate = new Date(nowMs)
  baseDate.setHours(0, 0, 0, 0)

  for (const ground of SEEDED_GROUNDS) {
    grounds.set(ground.id, {
      ...ground,
      supportedCategories: [...ground.supportedCategories],
      amenities: [...ground.amenities],
    })

    for (let dayOffset = 0; dayOffset < DAYS_TO_GENERATE; dayOffset++) {
      const dayDate = new Date(baseDate)
      dayDate.setDate(baseDate.getDate() + dayOffset)
      const dateKey = formatDateKey(dayDate)

      WINDOW_SLOTS.forEach((slot, slotIndex) => {
        const start = new Date(dayDate)
        start.setHours(slot.startHour, 0, 0, 0)

        const end = new Date(dayDate)
        end.setHours(slot.endHour, 0, 0, 0)

        const startTime = start.toISOString()
        const endTime = end.toISOString()
        const bookedCount = getInitialBookedCount(ground, dayOffset, slotIndex)
        const totalCapacity = ground.totalCapacity
        const availableSlots = Math.max(0, totalCapacity - bookedCount)

        const windowId = `${ground.id}_${dateKey}_${slot.suffix}`
        windows.set(windowId, {
          id: windowId,
          groundId: ground.id,
          date: dateKey,
          label: slot.label,
          startTime,
          endTime,
          totalCapacity,
          bookedCount,
          availableSlots,
          feeInr: slot.feeInr,
          status: computeWindowStatus(
            startTime,
            endTime,
            bookedCount,
            totalCapacity,
            nowMs,
          ),
        })
      })
    }
  }

  return { grounds, windows, bookings, idempotencyRecords }
}
