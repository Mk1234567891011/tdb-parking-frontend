import type { Booking, ParkingGround, ParkingWindow } from '@/types/parking'
import { formatTimeRange, formatVehicleCategory } from '@/utils/formatters'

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
  return (
    <section
      aria-label="Booking confirmation"
      className="rounded-xl border border-emerald-300 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Booking Confirmed
          </span>
          <h2 className="mt-2 text-xl font-bold text-stone-900">
            Reference: {booking.referenceCode}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-stone-500">Total Paid</p>
          <p className="text-xl font-bold text-stone-900">
            &#8377;{booking.feeInr}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-stone-500">Parking Ground</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{ground.name}</dd>
          <dd className="text-xs text-stone-600">{ground.location}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">Date &amp; Window</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {bookedWindow.date}
          </dd>
          <dd className="text-xs text-stone-600">
            {formatTimeRange(bookedWindow.startTime, bookedWindow.endTime)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">Pilgrim</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.pilgrimName}
          </dd>
          <dd className="text-xs text-stone-600">{booking.phoneNumber}</dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-stone-500">
            Spaces &amp; Vehicle Category
          </dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {booking.spacesCount} {booking.spacesCount === 1 ? 'space' : 'spaces'} (
            {formatVehicleCategory(booking.vehicleCategory)})
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3.5">
        <p className="text-xs font-semibold text-stone-700">
          Registered Vehicles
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
          Updated window availability:{' '}
          <span className="font-semibold text-stone-900">
            {bookedWindow.availableSlots} spaces remaining
          </span>
        </p>
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center rounded-lg bg-tdb-maroon px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-tdb-maroon-dark"
        >
          Book Another Slot
        </button>
      </div>
    </section>
  )
}
