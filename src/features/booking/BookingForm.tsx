import { useRef, useState, type FormEvent } from 'react'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useI18n } from '@/i18n/I18nContext'
import type {
  CreateBookingInput,
  ParkingGround,
  ParkingWindow,
  PaymentMethod,
  VehicleCategory,
} from '@/types/parking'
import {
  formatDateIST,
  formatTimeRange,
  formatVehicleCategory,
} from '@/utils/formatters'
import { MockPaymentModal } from './MockPaymentModal'

interface BookingFormProps {
  ground: ParkingGround
  window: ParkingWindow
  isSubmitting: boolean
  submitError: string | null
  onSubmit: (input: CreateBookingInput) => Promise<void>
}

interface FormErrors {
  pilgrimName?: string
  phoneNumber?: string
  spacesCount?: string
  vehicleNumbers?: Record<number, string>
}

const MAX_RENDERED_VEHICLE_INPUTS = 20

function generateIdempotencyKey(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

export function BookingForm({
  ground,
  window: selectedWindow,
  isSubmitting,
  submitError,
  onSubmit,
}: BookingFormProps) {
  const { language, t } = useI18n()
  const [idempotencyKey] = useState<string>(() => generateIdempotencyKey())
  const submitLockRef = useRef(false)
  const [pilgrimName, setPilgrimName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    ground.supportedCategories[0] ?? 'car',
  )
  const [spacesInput, setSpacesInput] = useState('1')
  const [vehicleNumbers, setVehicleNumbers] = useState<string[]>([''])
  const [errors, setErrors] = useState<FormErrors>({})
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  const activeCategory = ground.supportedCategories.includes(vehicleCategory)
    ? vehicleCategory
    : (ground.supportedCategories[0] ?? 'car')

  const parsedSpaces = Number.parseInt(spacesInput, 10)
  const validSpacesCount =
    Number.isInteger(parsedSpaces) && parsedSpaces > 0 ? parsedSpaces : 0
  const renderedInputCount = Math.min(
    Math.max(validSpacesCount, 1),
    MAX_RENDERED_VEHICLE_INPUTS,
  )

  function handleSpacesChange(rawValue: string) {
    setSpacesInput(rawValue)
    const nextCount = Number.parseInt(rawValue, 10)
    if (Number.isInteger(nextCount) && nextCount > 0) {
      const targetLength = Math.min(nextCount, MAX_RENDERED_VEHICLE_INPUTS)
      setVehicleNumbers((prev) =>
        Array.from({ length: targetLength }, (_, i) => prev[i] ?? ''),
      )
    }
  }

  function handleVehicleNumberChange(index: number, value: string) {
    setVehicleNumbers((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {}

    if (pilgrimName.trim().length < 2) {
      nextErrors.pilgrimName = t.bookingFlow.validation.pilgrimName
    }

    if (!/^[0-9+\-\s]{10,15}$/.test(phoneNumber.trim())) {
      nextErrors.phoneNumber = t.bookingFlow.validation.phoneNumber
    }

    if (!Number.isInteger(parsedSpaces) || parsedSpaces < 1) {
      nextErrors.spacesCount = t.bookingFlow.validation.spacesMin
    } else if (parsedSpaces > selectedWindow.availableSlots) {
      nextErrors.spacesCount = t.bookingFlow.validation.insufficientCapacity(
        selectedWindow.availableSlots,
      )
    }

    if (parsedSpaces >= 1 && parsedSpaces <= selectedWindow.availableSlots) {
      const vehicleErrors: Record<number, string> = {}
      const seen = new Set<string>()
      const countToCheck = Math.min(parsedSpaces, renderedInputCount)

      for (let i = 0; i < countToCheck; i++) {
        const reg = (vehicleNumbers[i] ?? '').trim().toUpperCase()
        if (reg.length < 4) {
          vehicleErrors[i] = t.bookingFlow.validation.vehicleMin(i + 1)
        } else if (seen.has(reg)) {
          vehicleErrors[i] = t.bookingFlow.validation.vehicleUnique(i + 1)
        } else {
          seen.add(reg)
        }
      }

      if (Object.keys(vehicleErrors).length > 0) {
        nextErrors.vehicleNumbers = vehicleErrors
      }
    }

    setErrors(nextErrors)
    return (
      !nextErrors.pilgrimName &&
      !nextErrors.phoneNumber &&
      !nextErrors.spacesCount &&
      !nextErrors.vehicleNumbers
    )
  }

  async function submitBookingWithPayment(
    paymentMethod: PaymentMethod = 'gate',
    paymentId?: string,
  ) {
    if (isSubmitting || submitLockRef.current) {
      return
    }
    if (!validate()) {
      return
    }

    const vehiclesToSubmit = Array.from(
      { length: parsedSpaces },
      (_, i) => (vehicleNumbers[i] ?? '').trim().toUpperCase(),
    )

    submitLockRef.current = true
    try {
      await onSubmit({
        groundId: ground.id,
        windowId: selectedWindow.id,
        pilgrimName: pilgrimName.trim(),
        phoneNumber: phoneNumber.trim(),
        vehicleCategory: activeCategory,
        vehicleNumbers: vehiclesToSubmit,
        idempotencyKey,
        paymentMethod,
        paymentId,
      })
    } finally {
      submitLockRef.current = false
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await submitBookingWithPayment('gate')
  }

  function handleOpenDemoPayment() {
    if (isSubmitting || submitLockRef.current) {
      return
    }
    if (!validate()) {
      return
    }
    setIsPaymentModalOpen(true)
  }

  const estimatedTotal =
    validSpacesCount > 0 ? validSpacesCount * selectedWindow.feeInr : 0

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e)
      }}
      noValidate
      className="animate-fade-in-up space-y-5 rounded-xl border border-stone-200 bg-white/95 p-5 shadow-sm sm:p-6"
    >
      <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-700">
        <p className="font-semibold text-stone-900">
          {t.bookingFlow.selectedSlotSummary(ground.name)}
        </p>
        <p className="mt-0.5">
          {formatDateIST(selectedWindow.date, language)} &middot;{' '}
          {formatTimeRange(
            selectedWindow.startTime,
            selectedWindow.endTime,
            language,
          )}{' '}
          &middot;{' '}
          <span className="font-semibold text-emerald-800">
            {t.bookingFlow.spacesRemaining(selectedWindow.availableSlots)}
          </span>
        </p>
      </div>

      {submitError ? <ErrorBanner message={submitError} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pilgrim-name"
            className="block text-sm font-medium text-stone-800"
          >
            {t.bookingFlow.pilgrimName}
          </label>
          <input
            id="pilgrim-name"
            name="pilgrimName"
            type="text"
            autoComplete="name"
            value={pilgrimName}
            onChange={(e) => setPilgrimName(e.target.value)}
            aria-invalid={Boolean(errors.pilgrimName)}
            aria-describedby={
              errors.pilgrimName ? 'pilgrim-name-error' : undefined
            }
            placeholder={t.bookingFlow.pilgrimNamePlaceholder}
            className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
          />
          {errors.pilgrimName ? (
            <p
              id="pilgrim-name-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {errors.pilgrimName}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="phone-number"
            className="block text-sm font-medium text-stone-800"
          >
            {t.bookingFlow.phoneNumber}
          </label>
          <input
            id="phone-number"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            aria-invalid={Boolean(errors.phoneNumber)}
            aria-describedby={
              errors.phoneNumber ? 'phone-number-error' : undefined
            }
            placeholder={t.bookingFlow.phoneNumberPlaceholder}
            className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
          />
          {errors.phoneNumber ? (
            <p
              id="phone-number-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {errors.phoneNumber}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="vehicle-category"
            className="block text-sm font-medium text-stone-800"
          >
            {t.bookingFlow.vehicleCategory}
          </label>
          <select
            id="vehicle-category"
            name="vehicleCategory"
            value={activeCategory}
            onChange={(e) =>
              setVehicleCategory(e.target.value as VehicleCategory)
            }
            className="mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
          >
            {ground.supportedCategories.map((cat) => (
              <option key={cat} value={cat}>
                {formatVehicleCategory(cat, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="spaces-count"
            className="block text-sm font-medium text-stone-800"
          >
            {t.bookingFlow.spacesCount}
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <button
              type="button"
              aria-label={t.bookingFlow.decreaseSpaces}
              disabled={validSpacesCount <= 1}
              onClick={() =>
                handleSpacesChange(String(Math.max(1, validSpacesCount - 1)))
              }
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white text-base font-bold text-tdb-ink transition-colors hover:bg-tdb-sage/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              &minus;
            </button>
            <input
              id="spaces-count"
              name="spacesCount"
              type="number"
              min={1}
              value={spacesInput}
              onChange={(e) => handleSpacesChange(e.target.value)}
              aria-invalid={Boolean(errors.spacesCount)}
              aria-describedby={
                errors.spacesCount ? 'spaces-count-error' : undefined
              }
              className="block h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-center text-sm font-semibold tabular-nums text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
            />
            <button
              type="button"
              aria-label={t.bookingFlow.increaseSpaces}
              disabled={validSpacesCount >= selectedWindow.availableSlots}
              onClick={() =>
                handleSpacesChange(String(Math.max(1, validSpacesCount + 1)))
              }
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white text-base font-bold text-tdb-ink transition-colors hover:bg-tdb-sage/50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              +
            </button>
          </div>
          {errors.spacesCount ? (
            <p
              id="spaces-count-error"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-700"
            >
              {errors.spacesCount}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="space-y-3 rounded-lg border border-stone-200 p-4">
        <legend className="px-1 text-sm font-semibold text-stone-800">
          {t.bookingFlow.vehicleLegend(renderedInputCount)}
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: renderedInputCount }, (_, index) => {
            const fieldError = errors.vehicleNumbers?.[index]
            const inputId = `vehicle-reg-${index}`
            const errorId = `vehicle-reg-${index}-error`

            return (
              <div key={inputId}>
                <label
                  htmlFor={inputId}
                  className="block text-xs font-medium text-stone-700"
                >
                  {t.bookingFlow.vehicleRegLabel(index + 1)}
                </label>
                <input
                  id={inputId}
                  name={inputId}
                  type="text"
                  value={vehicleNumbers[index] ?? ''}
                  onChange={(e) =>
                    handleVehicleNumberChange(index, e.target.value)
                  }
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? errorId : undefined}
                  placeholder={t.bookingFlow.vehicleRegPlaceholder}
                  className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm uppercase text-stone-900 shadow-xs focus:border-tdb-primary focus:outline-none focus:ring-2 focus:ring-tdb-primary/20"
                />
                {fieldError ? (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-1 text-xs font-medium text-rose-700"
                  >
                    {fieldError}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-tdb-sage bg-tdb-sage/40 p-4 sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-tdb-ink">
          {t.bookingFlow.totalFee}{' '}
          <span className="text-lg font-bold tabular-nums text-tdb-primary">
            &#8377;{estimatedTotal}
          </span>
        </p>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleOpenDemoPayment}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-tdb-primary bg-white px-4 py-2.5 text-sm font-semibold text-tdb-primary transition-colors hover:bg-tdb-sage/50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {t.bookingFlow.payOnlineDemoButton}
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-tdb-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-tdb-primary-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting
              ? t.bookingFlow.submittingButton
              : submitError
                ? t.bookingFlow.retryButton
                : t.bookingFlow.confirmButton}
          </button>
        </div>
      </div>

      {isPaymentModalOpen ? (
        <MockPaymentModal
          isOpen={isPaymentModalOpen}
          amountInr={estimatedTotal}
          groundName={ground.name}
          onClose={() => setIsPaymentModalOpen(false)}
          onSuccess={(paymentMethod, paymentId) => {
            setIsPaymentModalOpen(false)
            void submitBookingWithPayment(paymentMethod, paymentId)
          }}
        />
      ) : null}
    </form>
  )
}
