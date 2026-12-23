import { useState, type FormEvent } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { LoadingState } from '@/components/ui/LoadingState'
import { useI18n } from '@/i18n/I18nContext'
import {
  cancelBooking,
  getBookingsByPhone,
  isParkingApiError,
} from '@/services/mockApi'
import type { BookingDetails, BookingStatus } from '@/types/parking'
import { BookingCard } from './BookingCard'

type StatusFilter = 'all' | BookingStatus

function getErrorMessage(error: unknown, fallback: string): string {
  if (isParkingApiError(error)) {
    return error.message
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

export function MyBookingsView() {
  const { t } = useI18n()
  const [phoneInput, setPhoneInput] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [bookings, setBookings] = useState<BookingDetails[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [hasSearched, setHasSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [pendingCancelTarget, setPendingCancelTarget] =
    useState<BookingDetails | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')

  async function executeSearch(phone: string) {
    setIsLoading(true)
    setSearchError(null)
    setCancelError(null)
    try {
      const results = await getBookingsByPhone(phone)
      setBookings(results)
      setStatusFilter('all')
      setHasSearched(true)
      setAnnouncement(t.myBookings.foundAnnouncement(results.length))
    } catch (error) {
      setSearchError(getErrorMessage(error, 'Failed to retrieve bookings.'))
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const digits = phoneInput.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      setValidationError(t.myBookings.invalidPhone)
      return
    }
    setValidationError(null)
    await executeSearch(phoneInput.trim())
  }

  async function handleConfirmCancel() {
    const target = pendingCancelTarget
    if (!target || cancellingId) return

    setPendingCancelTarget(null)
    const previousBookings = bookings
    setCancelError(null)
    setCancellingId(target.id)

    // Optimistically update status in the list
    setBookings((prev) =>
      prev.map((item) =>
        item.id === target.id ? { ...item, status: 'cancelled' } : item,
      ),
    )

    try {
      const updated = await cancelBooking(target.id)
      setBookings((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? {
                ...item,
                status: updated.status,
                cancelledAt: updated.cancelledAt,
              }
            : item,
        ),
      )
      setAnnouncement(t.myBookings.cancelledAnnouncement(target.referenceCode))
    } catch (error) {
      // Restore previous booking state on failure
      setBookings(previousBookings)
      setCancelError(
        getErrorMessage(
          error,
          'Unable to cancel booking. Previous booking state has been restored.',
        ),
      )
    } finally {
      setCancellingId(null)
    }
  }

  const filteredBookings =
    statusFilter === 'all'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter)

  const filterOptions: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: t.myBookings.filterAll },
    { value: 'confirmed', label: t.myBookings.filterConfirmed },
    { value: 'cancelled', label: t.myBookings.filterCancelled },
  ]

  return (
    <div className="space-y-6">
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <form
        onSubmit={(e) => {
          void handleSearchSubmit(e)
        }}
        noValidate
        className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="bookings-phone"
              className="block text-sm font-medium text-stone-800"
            >
              {t.myBookings.phoneLabel}
            </label>
            <input
              id="bookings-phone"
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              aria-invalid={Boolean(validationError)}
              aria-describedby={
                validationError ? 'bookings-phone-error' : undefined
              }
              placeholder={t.myBookings.phonePlaceholder}
              className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-tdb-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-tdb-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? t.myBookings.searchingButton
              : t.myBookings.searchButton}
          </button>
        </div>

        {validationError ? (
          <p
            id="bookings-phone-error"
            role="alert"
            className="mt-2 text-xs font-medium text-rose-700"
          >
            {validationError}
          </p>
        ) : null}
      </form>

      {cancelError ? <ErrorBanner message={cancelError} /> : null}

      {isLoading ? (
        <LoadingState
          variant="bookings"
          message={t.myBookings.searchingState}
        />
      ) : searchError ? (
        <ErrorBanner
          message={searchError}
          onRetry={() => {
            void executeSearch(phoneInput.trim())
          }}
        />
      ) : !hasSearched ? (
        <div className="flex flex-col items-center rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-tdb-sage text-tdb-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
              />
            </svg>
          </div>
          <p className="mt-3 max-w-md text-sm text-tdb-muted">
            {t.myBookings.emptyPrompt}
          </p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-tdb-muted">
          {t.myBookings.emptyResult(phoneInput)}
        </div>
      ) : (
        <div className="space-y-4">
          <div
            role="group"
            aria-label={t.myBookings.filterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {filterOptions.map((option) => {
              const active = statusFilter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(option.value)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-tdb-primary bg-tdb-primary text-white'
                      : 'border-stone-300 bg-white text-tdb-ink hover:bg-tdb-sage/40'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <div className="space-y-4" aria-label="Booking results">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                isCancelling={cancellingId === booking.id}
                onCancel={(target) => setPendingCancelTarget(target)}
              />
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingCancelTarget)}
        title={t.myBookings.cancelDialogTitle}
        description={
          pendingCancelTarget
            ? t.myBookings.cancelDialogMessage(
                pendingCancelTarget.referenceCode,
              )
            : ''
        }
        cancelLabel={t.myBookings.cancelDialogKeep}
        confirmLabel={t.myBookings.cancelDialogConfirm}
        onCancel={() => setPendingCancelTarget(null)}
        onConfirm={() => {
          void handleConfirmCancel()
        }}
      />
    </div>
  )
}
