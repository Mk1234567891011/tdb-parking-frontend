import { useState, type FormEvent } from 'react'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { LoadingState } from '@/components/ui/LoadingState'
import { useI18n } from '@/i18n/I18nContext'
import {
  cancelBooking,
  getBookingsByPhone,
  isParkingApiError,
} from '@/services/mockApi'
import type { BookingDetails } from '@/types/parking'
import { BookingCard } from './BookingCard'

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
  const [hasSearched, setHasSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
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

  async function handleCancelBooking(target: BookingDetails) {
    if (cancellingId) return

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
              className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-tdb-maroon focus:outline-none focus:ring-2 focus:ring-tdb-maroon/20"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-lg bg-tdb-maroon px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-tdb-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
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
        <LoadingState message={t.myBookings.searchingState} />
      ) : searchError ? (
        <ErrorBanner
          message={searchError}
          onRetry={() => {
            void executeSearch(phoneInput.trim())
          }}
        />
      ) : hasSearched && bookings.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
          {t.myBookings.emptyResult(phoneInput)}
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-4" aria-label="Booking results">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isCancelling={cancellingId === booking.id}
              onCancel={(target) => {
                void handleCancelBooking(target)
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
