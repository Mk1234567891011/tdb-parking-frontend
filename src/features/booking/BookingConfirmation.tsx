import { useEffect, useMemo, useRef, useState } from 'react'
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

const QR_GRID_SIZE = 11

function buildQrMatrix(seedText: string): boolean[][] {
  let hash = 2166136261
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  return Array.from({ length: QR_GRID_SIZE }, (_, row) =>
    Array.from({ length: QR_GRID_SIZE }, (_, col) => {
      const inTopLeftFinder = row < 3 && col < 3
      const inTopRightFinder = row < 3 && col >= QR_GRID_SIZE - 3
      const inBottomLeftFinder = row >= QR_GRID_SIZE - 3 && col < 3
      if (inTopLeftFinder || inTopRightFinder || inBottomLeftFinder) {
        return true
      }
      const bit = (row * 17 + col * 31 + hash) >>> 0
      return bit % 3 !== 0
    }),
  )
}

export function BookingConfirmation({
  booking,
  ground,
  window: bookedWindow,
  onBookAnother,
}: BookingConfirmationProps) {
  const { language, t } = useI18n()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [copied, setCopied] = useState(false)

  const qrMatrix = useMemo(
    () =>
      buildQrMatrix(
        `${booking.referenceCode}:${booking.groundId}:${booking.windowId}`,
      ),
    [booking.referenceCode, booking.groundId, booking.windowId],
  )

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  async function handleCopyReference() {
    try {
      await navigator.clipboard.writeText(booking.referenceCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable in restricted context
    }
  }

  return (
    <section
      aria-label="Booking confirmation"
      className="animate-scale-in overflow-hidden rounded-2xl border border-tdb-secondary/40 bg-white shadow-md"
    >
      <div className="border-b border-tdb-gold/40 bg-tdb-primary px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tdb-gold px-2.5 py-0.5 text-xs font-bold text-tdb-ink">
              {t.bookingFlow.confirmationBadge}
            </span>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 font-mono text-xl font-bold tracking-tight text-white outline-none sm:text-2xl"
            >
              {t.bookingFlow.referenceLabel(booking.referenceCode)}
            </h2>
          </div>
          <div className="rounded-xl border border-white/20 bg-tdb-primary-dark/60 px-4 py-2 text-right">
            <p className="text-xs text-tdb-sage">{t.bookingFlow.totalPaid}</p>
            <p className="text-xl font-bold tabular-nums text-white">
              &#8377;{booking.feeInr}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <dl className="grid flex-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-tdb-muted">
                {t.bookingFlow.parkingGround}
              </dt>
              <dd className="mt-0.5 font-semibold text-tdb-ink">
                {ground.name}
              </dd>
              <dd className="text-xs text-tdb-muted">{ground.location}</dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-tdb-muted">
                {t.bookingFlow.dateAndWindow}
              </dt>
              <dd className="mt-0.5 font-semibold text-tdb-ink">
                {formatDateIST(bookedWindow.date, language)}
              </dd>
              <dd className="text-xs text-tdb-muted">
                {formatTimeRange(
                  bookedWindow.startTime,
                  bookedWindow.endTime,
                  language,
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-tdb-muted">
                {t.bookingFlow.pilgrimLabel}
              </dt>
              <dd className="mt-0.5 font-semibold text-tdb-ink">
                {booking.pilgrimName}
              </dd>
              <dd className="text-xs text-tdb-muted">{booking.phoneNumber}</dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-tdb-muted">
                {t.bookingFlow.spacesAndCategory}
              </dt>
              <dd className="mt-0.5 font-semibold text-tdb-ink">
                {booking.spacesCount}{' '}
                {booking.spacesCount === 1 ? 'space' : 'spaces'} (
                {formatVehicleCategory(booking.vehicleCategory, language)})
              </dd>
              {booking.paymentId ? (
                <dd className="mt-0.5 font-mono text-xs text-tdb-secondary">
                  {t.bookingFlow.paymentIdLabel}: {booking.paymentId}
                </dd>
              ) : null}
            </div>
          </dl>

          <div className="flex shrink-0 flex-col items-center rounded-xl border border-stone-200 bg-tdb-ivory p-3">
            <svg
              role="img"
              aria-label={`Digital gate pass QR for ${booking.referenceCode}`}
              viewBox={`0 0 ${QR_GRID_SIZE} ${QR_GRID_SIZE}`}
              className="h-24 w-24 rounded bg-white p-1.5 text-tdb-ink shadow-xs"
            >
              {qrMatrix.map((row, rIdx) =>
                row.map((filled, cIdx) =>
                  filled ? (
                    <rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx}
                      y={rIdx}
                      width="0.92"
                      height="0.92"
                      fill="currentColor"
                    />
                  ) : null,
                ),
              )}
            </svg>
            <p className="mt-2 max-w-[140px] text-center text-[11px] leading-tight text-tdb-muted">
              {t.bookingFlow.qrPassCaption}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-stone-200 bg-tdb-ivory p-4">
          <p className="text-xs font-semibold text-tdb-ink">
            {t.bookingFlow.registeredVehicles}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {booking.vehicleNumbers.map((reg) => (
              <li
                key={reg}
                className="rounded-md border border-stone-300 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-tdb-ink"
              >
                {reg}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-4 rounded-lg border border-tdb-sage bg-tdb-sage/40 px-3.5 py-2.5 text-xs leading-relaxed text-tdb-primary-dark">
          {t.bookingFlow.arrivalInstructions}
        </p>

        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-stone-300 pt-4">
          <span
            aria-hidden="true"
            className="absolute -left-9 -top-3 h-6 w-6 rounded-full border border-stone-200 bg-tdb-ivory print:hidden"
          />
          <span
            aria-hidden="true"
            className="absolute -right-9 -top-3 h-6 w-6 rounded-full border border-stone-200 bg-tdb-ivory print:hidden"
          />
          <p className="text-xs text-tdb-muted">
            {t.bookingFlow.updatedAvailability}{' '}
            <span className="font-semibold text-tdb-ink">
              {t.bookingFlow.spacesRemaining(bookedWindow.availableSlots)}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => {
                void handleCopyReference()
              }}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-tdb-ink transition-colors hover:bg-stone-50"
            >
              {copied ? t.bookingFlow.copiedReference : t.bookingFlow.copyReference}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-tdb-ink transition-colors hover:bg-stone-50"
            >
              {t.bookingFlow.printPass}
            </button>
            <button
              type="button"
              onClick={onBookAnother}
              className="inline-flex min-h-[40px] items-center rounded-lg bg-tdb-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-tdb-primary-dark"
            >
              {t.bookingFlow.bookAnother}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
