import type {
  Booking,
  BookingDetails,
  CreateBookingInput,
  GetWindowsParams,
  MockApiConfig,
  ParkingGround,
  ParkingWindow,
} from '@/types/parking'
import { ParkingApiError } from './errors'
import { computeWindowStatus, createSeedState, type SeedState } from './seed'

const DEFAULT_CONFIG: MockApiConfig = {
  minLatencyMs: 200,
  maxLatencyMs: 1500,
  failureRate: 0.2,
  failAfterBookingCommit: false,
  now: () => Date.now(),
  random: () => Math.random(),
}

let currentConfig: MockApiConfig = { ...DEFAULT_CONFIG }
let state: SeedState = createSeedState(currentConfig.now())
let bookingSequence = 1000

/** Per-window promise queue to serialize state mutations on the same window */
const windowLocks = new Map<string, Promise<void>>()

export function configureMockApi(overrides: Partial<MockApiConfig>): void {
  if (
    overrides.minLatencyMs !== undefined &&
    overrides.minLatencyMs < 0
  ) {
    throw new RangeError('minLatencyMs must be >= 0')
  }
  if (
    overrides.maxLatencyMs !== undefined &&
    overrides.maxLatencyMs < 0
  ) {
    throw new RangeError('maxLatencyMs must be >= 0')
  }
  if (
    overrides.failureRate !== undefined &&
    (overrides.failureRate < 0 || overrides.failureRate > 1)
  ) {
    throw new RangeError('failureRate must be between 0 and 1')
  }

  currentConfig = {
    ...currentConfig,
    ...overrides,
  }

  if (currentConfig.minLatencyMs > currentConfig.maxLatencyMs) {
    currentConfig.maxLatencyMs = currentConfig.minLatencyMs
  }
}

export function getMockApiConfig(): Readonly<MockApiConfig> {
  return { ...currentConfig }
}

export function resetMockApi(overrides?: Partial<MockApiConfig>): void {
  if (overrides) {
    configureMockApi(overrides)
  } else {
    currentConfig = { ...DEFAULT_CONFIG }
  }
  state = createSeedState(currentConfig.now())
  bookingSequence = 1000
  windowLocks.clear()
}

function getRandomLatencyMs(): number {
  const { minLatencyMs, maxLatencyMs, random } = currentConfig
  if (maxLatencyMs <= minLatencyMs) {
    return minLatencyMs
  }
  return Math.floor(minLatencyMs + random() * (maxLatencyMs - minLatencyMs + 1))
}

function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError')
}

async function simulateDelay(signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    throw createAbortError()
  }

  const delayMs = getRandomLatencyMs()
  if (delayMs > 0) {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort)
        resolve()
      }, delayMs)

      function onAbort() {
        clearTimeout(timer)
        reject(createAbortError())
      }

      signal?.addEventListener('abort', onAbort, { once: true })
    })
  }

  if (signal?.aborted) {
    throw createAbortError()
  }
}

async function simulateNetwork(signal?: AbortSignal): Promise<void> {
  await simulateDelay(signal)

  if (currentConfig.random() < currentConfig.failureRate) {
    throw new ParkingApiError(
      'NETWORK_ERROR',
      'Temporary network error while contacting parking service. Please try again.',
      503,
      true,
    )
  }
}

async function withWindowLock<T>(
  windowId: string,
  operation: () => T,
): Promise<T> {
  const previous = windowLocks.get(windowId) ?? Promise.resolve()
  let releaseLock: () => void = () => {}
  const current = new Promise<void>((resolve) => {
    releaseLock = resolve
  })

  const chained = previous.then(() => current)
  windowLocks.set(windowId, chained)

  await previous
  try {
    return operation()
  } finally {
    releaseLock()
    if (windowLocks.get(windowId) === chained) {
      windowLocks.delete(windowId)
    }
  }
}

function cloneGround(ground: ParkingGround): ParkingGround {
  return {
    ...ground,
    supportedCategories: [...ground.supportedCategories],
    amenities: [...ground.amenities],
  }
}

function cloneWindow(window: ParkingWindow, nowMs: number): ParkingWindow {
  const availableSlots = Math.max(0, window.totalCapacity - window.bookedCount)
  return {
    ...window,
    availableSlots,
    status: computeWindowStatus(
      window.startTime,
      window.endTime,
      window.bookedCount,
      window.totalCapacity,
      nowMs,
    ),
  }
}

function cloneBooking(booking: Booking): Booking {
  return {
    ...booking,
    vehicleNumbers: [...booking.vehicleNumbers],
  }
}

function validateBookingInput(input: CreateBookingInput): string[] {
  if (!input.pilgrimName || input.pilgrimName.trim().length < 2) {
    throw new ParkingApiError(
      'VALIDATION_ERROR',
      'Pilgrim name must be at least 2 characters.',
      400,
    )
  }

  const normalizedPhone = input.phoneNumber.trim()
  if (!/^[0-9+\-\s]{10,15}$/.test(normalizedPhone)) {
    throw new ParkingApiError(
      'VALIDATION_ERROR',
      'Phone number must be 10 to 15 digits.',
      400,
    )
  }

  if (!Array.isArray(input.vehicleNumbers) || input.vehicleNumbers.length === 0) {
    throw new ParkingApiError(
      'VALIDATION_ERROR',
      'At least one vehicle registration number is required.',
      400,
    )
  }

  const normalizedVehicles = input.vehicleNumbers.map((v) =>
    v.trim().toUpperCase(),
  )
  for (let i = 0; i < normalizedVehicles.length; i++) {
    const vehicle = normalizedVehicles[i]
    if (!vehicle || vehicle.length < 4) {
      throw new ParkingApiError(
        'VALIDATION_ERROR',
        `Vehicle registration number for space ${i + 1} must be at least 4 characters.`,
        400,
      )
    }
  }

  return normalizedVehicles
}

/**
 * 1. Fetch all active Travancore Devaswom Board parking grounds.
 */
export async function getParkingGrounds(): Promise<ParkingGround[]> {
  await simulateNetwork()
  return Array.from(state.grounds.values()).map(cloneGround)
}

/**
 * 2. Fetch 7-day parking windows, optionally filtered by groundId and/or date (YYYY-MM-DD).
 */
export async function getParkingWindows(
  params: GetWindowsParams = {},
): Promise<ParkingWindow[]> {
  await simulateNetwork(params.signal)

  if (params.groundId && !state.grounds.has(params.groundId)) {
    throw new ParkingApiError(
      'NOT_FOUND',
      `Parking ground "${params.groundId}" was not found.`,
      404,
    )
  }

  const nowMs = currentConfig.now()
  const results: ParkingWindow[] = []

  for (const window of state.windows.values()) {
    if (params.groundId && window.groundId !== params.groundId) {
      continue
    }
    if (params.date && window.date !== params.date) {
      continue
    }
    results.push(cloneWindow(window, nowMs))
  }

  results.sort((a, b) => a.startTime.localeCompare(b.startTime))
  return results
}

/**
 * 3. Create a parking booking with idempotency and concurrency-safe capacity reservation.
 */
export async function createBooking(
  input: CreateBookingInput,
): Promise<Booking> {
  const normalizedVehicles = validateBookingInput(input)
  const spacesCount = normalizedVehicles.length
  const idempotencyKey = input.idempotencyKey?.trim()

  if (currentConfig.failAfterBookingCommit) {
    await simulateDelay()
  } else {
    await simulateNetwork()
  }

  const committedBooking = await withWindowLock(input.windowId, () => {
    if (idempotencyKey) {
      const existing = state.idempotencyRecords.get(idempotencyKey)
      if (existing) {
        return cloneBooking(existing)
      }
    }

    const ground = state.grounds.get(input.groundId)
    if (!ground) {
      throw new ParkingApiError(
        'NOT_FOUND',
        `Parking ground "${input.groundId}" was not found.`,
        404,
      )
    }

    if (!ground.supportedCategories.includes(input.vehicleCategory)) {
      throw new ParkingApiError(
        'VALIDATION_ERROR',
        `Vehicle category "${input.vehicleCategory}" is not supported at ${ground.name}.`,
        400,
      )
    }

    const window = state.windows.get(input.windowId)
    if (!window || window.groundId !== input.groundId) {
      throw new ParkingApiError(
        'NOT_FOUND',
        `Parking window "${input.windowId}" was not found for ground "${input.groundId}".`,
        404,
      )
    }

    const nowMs = currentConfig.now()
    if (nowMs >= Date.parse(window.startTime)) {
      throw new ParkingApiError(
        'WINDOW_ALREADY_STARTED',
        'Cannot book a parking window that has already started or closed.',
        409,
      )
    }

    const remaining = Math.max(0, window.totalCapacity - window.bookedCount)
    if (remaining === 0) {
      throw new ParkingApiError(
        'WINDOW_FULL',
        'This parking window is already at full capacity.',
        409,
      )
    }

    if (spacesCount > remaining) {
      throw new ParkingApiError(
        'INSUFFICIENT_CAPACITY',
        `Only ${remaining} space(s) remaining in this window, but ${spacesCount} requested.`,
        409,
      )
    }

    window.bookedCount += spacesCount
    window.availableSlots = Math.max(0, window.totalCapacity - window.bookedCount)
    window.status = computeWindowStatus(
      window.startTime,
      window.endTime,
      window.bookedCount,
      window.totalCapacity,
      nowMs,
    )

    bookingSequence += 1
    const id = `bkg-${bookingSequence}`
    const referenceCode = `TDB-${bookingSequence}`

    const booking: Booking = {
      id,
      referenceCode,
      groundId: ground.id,
      windowId: window.id,
      pilgrimName: input.pilgrimName.trim(),
      phoneNumber: input.phoneNumber.trim(),
      spacesCount,
      vehicleNumbers: normalizedVehicles,
      vehicleCategory: input.vehicleCategory,
      feeInr: window.feeInr * spacesCount,
      paymentMethod: input.paymentMethod ?? 'gate',
      paymentId: input.paymentId,
      status: 'confirmed',
      createdAt: new Date(nowMs).toISOString(),
    }

    state.bookings.set(booking.id, booking)
    if (idempotencyKey) {
      state.idempotencyRecords.set(idempotencyKey, booking)
    }
    return cloneBooking(booking)
  })

  if (currentConfig.failAfterBookingCommit) {
    throw new ParkingApiError(
      'NETWORK_ERROR',
      'Booking was processed, but the network response failed. Please retry safely.',
      503,
      true,
    )
  }

  return committedBooking
}

/**
 * List all bookings currently stored in the in-memory service.
 */
export async function getBookings(): Promise<Booking[]> {
  await simulateNetwork()
  return Array.from(state.bookings.values()).map(cloneBooking)
}

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '')
}

/**
 * Retrieve bookings matching a pilgrim's phone number, enriched with ground and window details.
 */
export async function getBookingsByPhone(
  phoneNumber: string,
): Promise<BookingDetails[]> {
  const digits = normalizePhoneDigits(phoneNumber)
  if (digits.length < 10 || digits.length > 15) {
    throw new ParkingApiError(
      'VALIDATION_ERROR',
      'Enter a valid 10 to 15 digit phone number to search bookings.',
      400,
    )
  }

  await simulateNetwork()

  const nowMs = currentConfig.now()
  const matches: BookingDetails[] = []

  for (const booking of state.bookings.values()) {
    if (normalizePhoneDigits(booking.phoneNumber) !== digits) {
      continue
    }

    const ground = state.grounds.get(booking.groundId)
    const win = state.windows.get(booking.windowId)
    const windowStartTime = win?.startTime ?? booking.createdAt
    const windowEndTime = win?.endTime ?? booking.createdAt

    matches.push({
      ...cloneBooking(booking),
      groundName: ground?.name ?? booking.groundId,
      groundLocation: ground?.location ?? '',
      windowDate: win?.date ?? '',
      windowLabel: win?.label ?? '',
      windowStartTime,
      windowEndTime,
      isWindowStarted: nowMs >= Date.parse(windowStartTime),
    })
  }

  matches.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return matches
}

/**
 * 4. Retrieve a booking by its internal ID or pilgrim reference code.
 */
export async function getBookingById(
  bookingIdOrRef: string,
): Promise<Booking> {
  await simulateNetwork()

  const query = bookingIdOrRef.trim()
  if (!query) {
    throw new ParkingApiError(
      'VALIDATION_ERROR',
      'Booking ID or reference code is required.',
      400,
    )
  }

  const direct = state.bookings.get(query)
  if (direct) {
    return cloneBooking(direct)
  }

  const normalizedRef = query.toUpperCase()
  for (const booking of state.bookings.values()) {
    if (booking.referenceCode.toUpperCase() === normalizedRef) {
      return cloneBooking(booking)
    }
  }

  throw new ParkingApiError(
    'NOT_FOUND',
    `Booking "${bookingIdOrRef}" was not found.`,
    404,
  )
}

/**
 * 5. Cancel a confirmed booking and restore the parking window's capacity.
 */
export async function cancelBooking(bookingId: string): Promise<Booking> {
  await simulateNetwork()

  const existing = state.bookings.get(bookingId.trim())
  if (!existing) {
    throw new ParkingApiError(
      'NOT_FOUND',
      `Booking "${bookingId}" was not found.`,
      404,
    )
  }

  return withWindowLock(existing.windowId, () => {
    if (existing.status === 'cancelled') {
      throw new ParkingApiError(
        'BOOKING_ALREADY_CANCELLED',
        `Booking "${existing.referenceCode}" is already cancelled.`,
        409,
      )
    }

    const window = state.windows.get(existing.windowId)
    const nowMs = currentConfig.now()

    if (window && nowMs >= Date.parse(window.startTime)) {
      throw new ParkingApiError(
        'WINDOW_ALREADY_STARTED',
        'Cannot cancel a booking because the parking window has already started.',
        409,
      )
    }

    if (window) {
      window.bookedCount = Math.max(0, window.bookedCount - existing.spacesCount)
      window.availableSlots = Math.max(0, window.totalCapacity - window.bookedCount)
      window.status = computeWindowStatus(
        window.startTime,
        window.endTime,
        window.bookedCount,
        window.totalCapacity,
        nowMs,
      )
    }

    existing.status = 'cancelled'
    existing.cancelledAt = new Date(nowMs).toISOString()

    return cloneBooking(existing)
  })
}
