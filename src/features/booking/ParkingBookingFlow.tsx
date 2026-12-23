import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createBooking,
  getMockApiConfig,
  getParkingGrounds,
  getParkingWindows,
  isParkingApiError,
} from '@/services/mockApi'
import type {
  Booking,
  CreateBookingInput,
  ParkingGround,
  ParkingWindow,
} from '@/types/parking'
import { getNextSevenDates } from '@/utils/formatters'
import { BookingConfirmation } from './BookingConfirmation'
import { BookingForm } from './BookingForm'
import { DateSelector } from './DateSelector'
import { GroundSelector } from './GroundSelector'
import { WindowList } from './WindowList'

interface ConfirmedBookingState {
  booking: Booking
  ground: ParkingGround
  window: ParkingWindow
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (isParkingApiError(error)) {
    return error.message
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

export function ParkingBookingFlow() {
  const dates = useMemo(() => getNextSevenDates(getMockApiConfig().now()), [])

  const [grounds, setGrounds] = useState<ParkingGround[]>([])
  const [groundsLoading, setGroundsLoading] = useState(true)
  const [groundsError, setGroundsError] = useState<string | null>(null)

  const [selectedGroundId, setSelectedGroundId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>(() => dates[0] ?? '')

  const [windows, setWindows] = useState<ParkingWindow[]>([])
  const [windowsLoading, setWindowsLoading] = useState(false)
  const [windowsError, setWindowsError] = useState<string | null>(null)

  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<ConfirmedBookingState | null>(null)

  const applyGroundsResult = useCallback((data: ParkingGround[]) => {
    setGrounds(data)
    setSelectedGroundId((prev) => {
      const nextId =
        prev && data.some((g) => g.id === prev) ? prev : (data[0]?.id ?? null)
      if (nextId) {
        setWindowsLoading(true)
      }
      return nextId
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    getParkingGrounds()
      .then((data) => {
        if (!cancelled) {
          applyGroundsResult(data)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setGroundsError(
            getErrorMessage(error, 'Failed to load parking grounds.'),
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setGroundsLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [applyGroundsResult])

  useEffect(() => {
    if (!selectedGroundId || !selectedDate) {
      return
    }
    let cancelled = false
    getParkingWindows({ groundId: selectedGroundId, date: selectedDate })
      .then((data) => {
        if (!cancelled) {
          setWindows(data)
          setWindowsError(null)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setWindows([])
          setWindowsError(
            getErrorMessage(error, 'Failed to load parking windows.'),
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setWindowsLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [selectedGroundId, selectedDate])

  function handleRetryGrounds() {
    setGroundsLoading(true)
    setGroundsError(null)
    void getParkingGrounds()
      .then((data) => {
        applyGroundsResult(data)
      })
      .catch((error: unknown) => {
        setGroundsError(
          getErrorMessage(error, 'Failed to load parking grounds.'),
        )
      })
      .finally(() => {
        setGroundsLoading(false)
      })
  }

  function handleRetryWindows() {
    if (!selectedGroundId || !selectedDate) return
    setWindowsLoading(true)
    setWindowsError(null)
    void getParkingWindows({ groundId: selectedGroundId, date: selectedDate })
      .then((data) => {
        setWindows(data)
        setWindowsError(null)
      })
      .catch((error: unknown) => {
        setWindows([])
        setWindowsError(
          getErrorMessage(error, 'Failed to load parking windows.'),
        )
      })
      .finally(() => {
        setWindowsLoading(false)
      })
  }

  const selectedGround =
    grounds.find((g) => g.id === selectedGroundId) ?? null
  const selectedWindow =
    windows.find((w) => w.id === selectedWindowId) ?? null

  function handleSelectGround(groundId: string) {
    if (groundId !== selectedGroundId) {
      setWindowsLoading(true)
      setWindowsError(null)
    }
    setSelectedGroundId(groundId)
    setSelectedWindowId(null)
    setSubmitError(null)
    setConfirmed(null)
  }

  function handleSelectDate(date: string) {
    if (date !== selectedDate && selectedGroundId) {
      setWindowsLoading(true)
      setWindowsError(null)
    }
    setSelectedDate(date)
    setSelectedWindowId(null)
    setSubmitError(null)
    setConfirmed(null)
  }

  function handleSelectWindow(win: ParkingWindow) {
    setSelectedWindowId(win.id)
    setSubmitError(null)
    setConfirmed(null)
  }

  async function handleBookingSubmit(input: CreateBookingInput) {
    if (!selectedGround || !selectedWindow) return

    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const booking = await createBooking(input)

      const nextBooked = selectedWindow.bookedCount + booking.spacesCount
      const nextAvailable = Math.max(
        0,
        selectedWindow.totalCapacity - nextBooked,
      )
      const updatedWindow: ParkingWindow = {
        ...selectedWindow,
        bookedCount: nextBooked,
        availableSlots: nextAvailable,
        status: nextAvailable === 0 ? 'full' : selectedWindow.status,
      }

      setWindows((prev) =>
        prev.map((w) => (w.id === booking.windowId ? updatedWindow : w)),
      )

      setSelectedWindowId(null)
      setConfirmed({
        booking,
        ground: selectedGround,
        window: updatedWindow,
      })
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'Unable to complete booking. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleBookAnother() {
    setConfirmed(null)
    setSelectedWindowId(null)
    setSubmitError(null)
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="step-1-heading">
        <h2
          id="step-1-heading"
          className="mb-3 text-base font-semibold text-stone-900 sm:text-lg"
        >
          1. Select Parking Ground
        </h2>
        <GroundSelector
          grounds={grounds}
          selectedGroundId={selectedGroundId}
          isLoading={groundsLoading}
          error={groundsError}
          onSelect={handleSelectGround}
          onRetry={handleRetryGrounds}
        />
      </section>

      <section aria-labelledby="step-2-heading">
        <h2
          id="step-2-heading"
          className="mb-3 text-base font-semibold text-stone-900 sm:text-lg"
        >
          2. Select Date
        </h2>
        <DateSelector
          dates={dates}
          selectedDate={selectedDate}
          onSelect={handleSelectDate}
        />
      </section>

      {selectedGroundId ? (
        <section aria-labelledby="step-3-heading">
          <h2
            id="step-3-heading"
            className="mb-3 text-base font-semibold text-stone-900 sm:text-lg"
          >
            3. Choose Parking Window
          </h2>
          <WindowList
            windows={windows}
            selectedWindowId={selectedWindowId}
            isLoading={windowsLoading}
            error={windowsError}
            onSelect={handleSelectWindow}
            onRetry={handleRetryWindows}
          />
        </section>
      ) : null}

      {confirmed ? (
        <BookingConfirmation
          booking={confirmed.booking}
          ground={confirmed.ground}
          window={confirmed.window}
          onBookAnother={handleBookAnother}
        />
      ) : selectedGround && selectedWindow ? (
        <section aria-labelledby="step-4-heading">
          <h2
            id="step-4-heading"
            className="mb-3 text-base font-semibold text-stone-900 sm:text-lg"
          >
            4. Enter Pilgrim &amp; Vehicle Details
          </h2>
          <BookingForm
            key={selectedWindow.id}
            ground={selectedGround}
            window={selectedWindow}
            isSubmitting={isSubmitting}
            submitError={submitError}
            onSubmit={handleBookingSubmit}
          />
        </section>
      ) : null}
    </div>
  )
}
