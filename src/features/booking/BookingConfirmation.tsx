import { useEffect, useRef } from 'react'
import { useI18n } from '@/i18n/I18nContext'
import type { Booking, ParkingGround, ParkingWindow } from '@/types/parking'
import {
  formatDateIST,
  formatTimeRange,
  formatVehicleCategory,
} from '@/utils/formatters'

interface BookingConfirmationProps {
  booking: Booking
  ground: ParkingGround
  window: ParkingWindow
  onBookAnother: () => void
}

export function BookingConfirmation({
  booking,
  ground,
  window: bookedWindow,
  onBookAnother,
}: BookingConfirmationProps) {
  const { language, t } = useI18n()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section
      aria-label="Booking confirmation"
      className="rounded-xl border border-emerald-300 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            {t.bookingFlow.confirmationBadge}
          </span>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 text-xl font-bold text-stone-900 outline-none"
          >
            {t.bookingFlow.referenceLabel(booking.referenceCode)}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-stone-500">{t.bookingFlow.totalPaid}</p>
          <p className="text-xl font-bold text-stone-900">
            &#8377;{booking.feeInr}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-stone-500">
            {t.bookingFlow.parkingGround}
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{ground.name}</dd>
          <dd className="text-xs text-stone-600">{ground.location}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            {t.bookingFlow.dateAndWindow}
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {formatDateIST(bookedWindow.date, language)}
          </dd>
          <dd className="text-xs text-stone-600">
            {formatTimeRange(
              bookedWindow.startTime,
              bookedWindow.endTime,
              language,
            )}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            {t.bookingFlow.pilgrimLabel}
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.pilgrimName}
          </dd>
          <dd className="text-xs text-stone-600">{booking.phoneNumber}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            {t.bookingFlow.spacesAndCategory}
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.spacesCount}{' '}
            {booking.spacesCount === 1 ? 'space' : 'spaces'} (
            {formatVehicleCategory(booking.vehicleCategory, language)})
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3.5">
        <p className="text-xs font-semibold text-stone-700">
          {t.bookingFlow.registeredVehicles}
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {booking.vehicleNumbers.map((reg) => (
            <li
              key={reg}
              className="rounded-md border border-stone-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-stone-900"
            >
              {reg}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
        <p className="text-xs text-stone-600">
          {t.bookingFlow.updatedAvailability}{' '}
          <span className="font-semibold text-stone-900">
            {t.bookingFlow.spacesRemaining(bookedWindow.availableSlots)}
          </span>
        </p>
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center rounded-lg bg-tdb-maroon px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-tdb-maroon-dark"
        >
          {t.bookingFlow.bookAnother}
        </button>
      </div>
    </section>
  )
}
