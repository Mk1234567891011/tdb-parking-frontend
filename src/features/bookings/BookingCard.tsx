import type { BookingDetails } from '@/types/parking'
import {
  formatDateIST,
  formatTimeIST,
  formatVehicleCategory,
} from '@/utils/formatters'

interface BookingCardProps {
  booking: BookingDetails
  isCancelling: boolean
  onCancel: (booking: BookingDetails) => void
}

export function BookingCard({
  booking,
  isCancelling,
  onCancel,
}: BookingCardProps) {
  const isCancelled = booking.status === 'cancelled'
  const canCancel = !isCancelled && !booking.isWindowStarted

  return (
    <article
      aria-label={`Booking ${booking.referenceCode}`}
      className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <p className="font-mono text-sm font-bold text-stone-900">
            {booking.referenceCode}
          </p>
          <p className="text-xs text-stone-600">
            {booking.pilgrimName} &middot; {booking.phoneNumber}
          </p>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            isCancelled
              ? 'border-stone-300 bg-stone-100 text-stone-700'
              : 'border-emerald-200 bg-emerald-100 text-emerald-800'
          }`}
        >
          {isCancelled ? 'Cancelled' : 'Confirmed'}
        </span>
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium text-stone-500">Parking Ground</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.groundName}
          </dd>
          {booking.groundLocation ? (
            <dd className="text-xs text-stone-600">{booking.groundLocation}</dd>
          ) : null}
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            Date &amp; Start Time (IST)
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {formatDateIST(booking.windowDate || booking.windowStartTime)}
          </dd>
          <dd className="text-xs text-stone-600">
            Starts at {formatTimeIST(booking.windowStartTime)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            Spaces &amp; Fee
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.spacesCount}{' '}
            {booking.spacesCount === 1 ? 'space' : 'spaces'} (
            {formatVehicleCategory(booking.vehicleCategory)})
          </dd>
          <dd className="text-xs text-stone-600">&#8377;{booking.feeInr}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-xs font-medium text-stone-500">Vehicle Numbers</p>
        <ul className="mt-1.5 flex flex-wrap gap-2">
          {booking.vehicleNumbers.map((reg) => (
            <li
              key={reg}
              className="rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-xs font-semibold text-stone-900"
            >
              {reg}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-stone-200 pt-3 sm:flex-row sm:items-center">
        {isCancelled ? (
          <p className="text-xs text-stone-600">
            {booking.cancelledAt
              ? `Cancelled on ${formatDateIST(booking.cancelledAt)} at ${formatTimeIST(booking.cancelledAt)}`
              : 'Booking cancelled.'}
          </p>
        ) : booking.isWindowStarted ? (
          <p className="text-xs font-medium text-amber-800">
            Cancellation unavailable: this parking window has already started.
          </p>
        ) : (
          <p className="text-xs text-stone-600">
            Eligible for cancellation before window start time.
          </p>
        )}

        {!isCancelled ? (
          <button
            type="button"
            disabled={!canCancel || isCancelling}
            onClick={() => onCancel(booking)}
            className="inline-flex shrink-0 items-center rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:text-stone-400"
          >
            {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        ) : null}
      </div>
    </article>
  )
}
