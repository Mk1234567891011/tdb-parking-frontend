export type VehicleCategory = 'two-wheeler' | 'car' | 'suv' | 'bus' | 'heavy'

export interface RouteNavItem {
  label: string
  to: string
}

export interface ParkingGround {
  id: string
  name: string
  location: string
  distanceFromTempleKm: number
  supportedCategories: VehicleCategory[]
  totalCapacity: number
  amenities: string[]
  imageUrl?: string
  imageAlt?: string
  isActive: boolean
}

export type ParkingWindowStatus = 'available' | 'full' | 'started' | 'closed'

export interface ParkingWindow {
  id: string
  groundId: string
  /** ISO calendar date in YYYY-MM-DD */
  date: string
  label: string
  /** ISO 8601 timestamp */
  startTime: string
  /** ISO 8601 timestamp */
  endTime: string
  totalCapacity: number
  bookedCount: number
  availableSlots: number
  feeInr: number
  status: ParkingWindowStatus
}

export type BookingStatus = 'confirmed' | 'cancelled'

export type PaymentMethod = 'gate' | 'upi' | 'card' | 'netbanking'

export interface Booking {
  id: string
  referenceCode: string
  groundId: string
  windowId: string
  pilgrimName: string
  phoneNumber: string
  spacesCount: number
  vehicleNumbers: string[]
  vehicleCategory: VehicleCategory
  feeInr: number
  paymentMethod?: PaymentMethod
  paymentId?: string
  status: BookingStatus
  createdAt: string
  cancelledAt?: string
}

export interface BookingDetails extends Booking {
  groundName: string
  groundLocation: string
  windowDate: string
  windowLabel: string
  windowStartTime: string
  windowEndTime: string
  isWindowStarted: boolean
}

export interface GetWindowsParams {
  groundId?: string
  date?: string
  signal?: AbortSignal
}

export interface CreateBookingInput {
  groundId: string
  windowId: string
  pilgrimName: string
  phoneNumber: string
  vehicleNumbers: string[]
  vehicleCategory: VehicleCategory
  idempotencyKey?: string
  paymentMethod?: PaymentMethod
  paymentId?: string
}

export interface MockApiConfig {
  minLatencyMs: number
  maxLatencyMs: number
  /** Probability in [0, 1] of simulating a transient failure */
  failureRate: number
  /** Simulate server-side booking commit followed by client-visible network failure */
  failAfterBookingCommit?: boolean
  /** Clock provider for deterministic time-based tests */
  now: () => number
  /** Random provider in [0, 1) for deterministic latency/failure tests */
  random: () => number
}
