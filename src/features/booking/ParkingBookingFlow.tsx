import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useI18n } from '@/i18n/I18nContext'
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
import { formatDateIST, formatTimeRange } from '@/utils/formatters'
import { BookingConfirmation } from './BookingConfirmation'
import { BookingForm } from './BookingForm'
import { BookingStepper } from './BookingStepper'
import { DateSelector } from './DateSelector'
import { GroundSelector } from './GroundSelector'
import { WindowList } from './WindowList'

interface ConfirmedBookingState {
  key: string
  booking: Booking
  ground: ParkingGround
  window: ParkingWindow
}

interface ScopedSelectionState {
  key: string
  windowId: string
}

interface ScopedErrorState {
  key: string
  message: string
}

interface WindowsFetchState {
  key: string | null
  items: ParkingWindow[]
  error: string | null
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

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function ParkingBookingFlow() {
  const { language, t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()
  const dates = useMemo(() => getNextSevenDates(getMockApiConfig().now()), [])
  const defaultDate = dates[0] ?? ''

  const [grounds, setGrounds] = useState<ParkingGround[]>([])
  const [groundsLoading, setGroundsLoading] = useState(true)
  const [groundsError, setGroundsError] = useState<string | null>(null)

  const rawGroundParam = searchParams.get('ground')
  const rawDateParam = searchParams.get('date')

  const selectedDate =
    rawDateParam && dates.includes(rawDateParam) ? rawDateParam : defaultDate

  const selectedGroundId = useMemo(() => {
    if (grounds.length === 0) {
      return null
    }
    if (rawGroundParam && grounds.some((g) => g.id === rawGroundParam)) {
      return rawGroundParam
    }
    return grounds[0]?.id ?? null
  }, [grounds, rawGroundParam])

  const selectionKey = `${selectedGroundId ?? ''}::${selectedDate}`

  const [windowsState, setWindowsState] = useState<WindowsFetchState>({
    key: null,
    items: [],
    error: null,
  })
  const [isRetryingWindows, setIsRetryingWindows] = useState(false)

  const [selectedWindowState, setSelectedWindowState] =
    useState<ScopedSelectionState | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitErrorState, setSubmitErrorState] =
    useState<ScopedErrorState | null>(null)
  const [confirmedState, setConfirmedState] =
    useState<ConfirmedBookingState | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const latestWindowsRequestIdRef = useRef(0)
  const isSubmittingRef = useRef(false)
  const step1HeadingRef = useRef<HTMLHeadingElement>(null)

  // Normalize missing or invalid URL parameters once grounds have loaded
  useEffect(() => {
    if (!selectedGroundId || !selectedDate) {
      return
    }
    if (rawGroundParam !== selectedGroundId || rawDateParam !== selectedDate) {
      setSearchParams(
        { ground: selectedGroundId, date: selectedDate },
        { replace: true },
      )
    }
  }, [
    selectedGroundId,
    selectedDate,
    rawGroundParam,
    rawDateParam,
    setSearchParams,
  ])

  const applyGroundsResult = useCallback((data: ParkingGround[]) => {
    setGrounds(data)
    setGroundsError(null)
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

    const requestId = ++latestWindowsRequestIdRef.current
    const controller = new AbortController()
    const currentKey = `${selectedGroundId}::${selectedDate}`

    getParkingWindows({
      groundId: selectedGroundId,
      date: selectedDate,
      signal: controller.signal,
    })
      .then((data) => {
        if (
          latestWindowsRequestIdRef.current !== requestId ||
          controller.signal.aborted
        ) {
          return
        }
        setWindowsState({
          key: currentKey,
          items: data,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (
          latestWindowsRequestIdRef.current !== requestId ||
          controller.signal.aborted ||
          isAbortError(error)
        ) {
          return
        }
        setWindowsState({
          key: currentKey,
          items: [],
          error: getErrorMessage(error, 'Failed to load parking windows.'),
        })
      })
      .finally(() => {
        if (
          latestWindowsRequestIdRef.current === requestId &&
          !controller.signal.aborted
        ) {
          setIsRetryingWindows(false)
        }
      })

    return () => {
      controller.abort()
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
    const requestId = ++latestWindowsRequestIdRef.current
    const currentKey = `${selectedGroundId}::${selectedDate}`
    setIsRetryingWindows(true)

    void getParkingWindows({ groundId: selectedGroundId, date: selectedDate })
      .then((data) => {
        if (latestWindowsRequestIdRef.current !== requestId) return
        setWindowsState({
          key: currentKey,
          items: data,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (latestWindowsRequestIdRef.current !== requestId) return
        setWindowsState({
          key: currentKey,
          items: [],
          error: getErrorMessage(error, 'Failed to load parking windows.'),
        })
      })
      .finally(() => {
        if (latestWindowsRequestIdRef.current === requestId) {
          setIsRetryingWindows(false)
        }
      })
  }

  const windows =
    windowsState.key === selectionKey ? windowsState.items : []
  const windowsError =
    windowsState.key === selectionKey ? windowsState.error : null
  const windowsLoading =
    Boolean(selectedGroundId && selectedDate) &&
    (windowsState.key !== selectionKey || isRetryingWindows)

  const selectedWindowId =
    selectedWindowState?.key === selectionKey
      ? selectedWindowState.windowId
      : null
  const submitError =
    submitErrorState?.key === selectionKey ? submitErrorState.message : null
  const confirmed =
    confirmedState?.key === selectionKey ? confirmedState : null

  const selectedGround =
    grounds.find((g) => g.id === selectedGroundId) ?? null
  const selectedWindow =
    windows.find((w) => w.id === selectedWindowId) ?? null

  function handleSelectGround(groundId: string) {
    setSearchParams({ ground: groundId, date: selectedDate })
    setSelectedWindowState(null)
    setSubmitErrorState(null)
    setConfirmedState(null)
  }

  function handleSelectDate(date: string) {
    if (selectedGroundId) {
      setSearchParams({ ground: selectedGroundId, date })
    } else {
      setSearchParams({ date })
    }
    setSelectedWindowState(null)
    setSubmitErrorState(null)
    setConfirmedState(null)
  }

  function handleSelectWindow(win: ParkingWindow) {
    setSelectedWindowState({ key: selectionKey, windowId: win.id })
    setSubmitErrorState(null)
    setConfirmedState(null)
  }

  async function handleBookingSubmit(input: CreateBookingInput) {
    if (!selectedGround || !selectedWindow || isSubmittingRef.current) return

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setSubmitErrorState(null)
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

      setWindowsState((prev) =>
        prev.key === selectionKey
          ? {
              ...prev,
              items: prev.items.map((w) =>
                w.id === booking.windowId ? updatedWindow : w,
              ),
            }
          : prev,
      )

      setSelectedWindowState(null)
      setConfirmedState({
        key: selectionKey,
        booking,
        ground: selectedGround,
        window: updatedWindow,
      })
      setAnnouncement(
        t.bookingFlow.bookingConfirmedAnnouncement(
          booking.referenceCode,
          selectedGround.name,
        ),
      )
    } catch (error) {
      setSubmitErrorState({
        key: selectionKey,
        message: getErrorMessage(
          error,
          'Unable to complete booking. Please try again.',
        ),
      })
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function handleBookAnother() {
    setConfirmedState(null)
    setSelectedWindowState(null)
    setSubmitErrorState(null)
    setAnnouncement('')
    step1HeadingRef.current?.focus()
  }

  return (
    <div className="space-y-8">
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <BookingStepper
        hasGround={Boolean(selectedGroundId)}
        hasDate={Boolean(selectedDate)}
        hasWindow={Boolean(selectedWindow)}
        isConfirmed={Boolean(confirmed)}
      />

      <section aria-labelledby="step-1-heading">
        <h2
          id="step-1-heading"
          ref={step1HeadingRef}
          tabIndex={-1}
          className="mb-3 text-base font-semibold text-stone-900 outline-none sm:text-lg"
        >
          {t.bookingFlow.step1}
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
          {t.bookingFlow.step2}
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
            {t.bookingFlow.step3}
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
            {t.bookingFlow.step4}
          </h2>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <BookingForm
                key={selectedWindow.id}
                ground={selectedGround}
                window={selectedWindow}
                isSubmitting={isSubmitting}
                submitError={submitError}
                onSubmit={handleBookingSubmit}
              />
            </div>

            <aside
              aria-label={t.bookingFlow.summaryTitle}
              className="animate-fade-in-up hidden rounded-2xl border border-stone-200 bg-white/95 p-5 shadow-sm lg:sticky lg:top-6 lg:col-span-4 lg:block"
            >
              <h3 className="border-b border-stone-200 pb-3 text-sm font-bold uppercase tracking-wide text-tdb-primary">
                {t.bookingFlow.summaryTitle}
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-tdb-muted">
                    {t.bookingFlow.summaryGround}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-tdb-ink">
                    {selectedGround.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-tdb-muted">
                    {t.bookingFlow.summaryDate}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-tdb-ink">
                    {formatDateIST(selectedWindow.date, language)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-tdb-muted">
                    {t.bookingFlow.summaryWindow}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-tdb-ink">
                    {formatTimeRange(
                      selectedWindow.startTime,
                      selectedWindow.endTime,
                      language,
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-tdb-muted">
                    {t.bookingFlow.summaryRate}
                  </dt>
                  <dd className="mt-0.5 font-bold tabular-nums text-tdb-secondary">
                    &#8377;{selectedWindow.feeInr}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 rounded-lg bg-tdb-sage/60 p-3 text-xs leading-relaxed text-tdb-ink">
                {t.bookingFlow.summaryCancelNote}
              </p>
            </aside>
          </div>
        </section>
      ) : null}
    </div>
  )
}
