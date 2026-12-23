import { useI18n } from '@/i18n/I18nContext'

interface BookingStepperProps {
  hasGround: boolean
  hasDate: boolean
  hasWindow: boolean
  isConfirmed: boolean
}

export function BookingStepper({
  hasGround,
  hasDate,
  hasWindow,
  isConfirmed,
}: BookingStepperProps) {
  const { t } = useI18n()

  const steps = [
    {
      num: 1,
      label: t.bookingFlow.stepShort1,
      done: hasGround,
      active: !hasGround,
    },
    {
      num: 2,
      label: t.bookingFlow.stepShort2,
      done: hasGround && hasDate,
      active: hasGround && !hasDate,
    },
    {
      num: 3,
      label: t.bookingFlow.stepShort3,
      done: hasWindow || isConfirmed,
      active: hasGround && hasDate && !hasWindow && !isConfirmed,
    },
    {
      num: 4,
      label: t.bookingFlow.stepShort4,
      done: isConfirmed,
      active: hasWindow && !isConfirmed,
    },
  ]

  return (
    <div
      role="region"
      aria-label={t.bookingFlow.progressLabel}
      className="rounded-2xl border border-stone-200/90 bg-white/90 px-4 py-3 shadow-xs backdrop-blur-[2px]"
    >
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((step) => (
          <li key={step.num} className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                step.done
                  ? 'bg-tdb-secondary text-white'
                  : step.active
                    ? 'bg-tdb-primary text-white ring-2 ring-tdb-gold/60'
                    : 'bg-tdb-sage text-tdb-muted'
              }`}
            >
              {step.done ? '✓' : step.num}
            </span>
            <span
              className={`truncate text-xs font-semibold sm:text-sm ${
                step.active || step.done ? 'text-tdb-ink' : 'text-tdb-muted'
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
