import { useEffect, useRef, useState } from 'react'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useI18n } from '@/i18n/I18nContext'
import type { PaymentMethod } from '@/types/parking'

interface MockPaymentModalProps {
  isOpen: boolean
  amountInr: number
  groundName: string
  onSuccess: (paymentMethod: PaymentMethod, paymentId: string) => void
  onClose: () => void
}

type DemoMethod = 'upi' | 'card' | 'netbanking'

export function MockPaymentModal({
  isOpen,
  amountInr,
  groundName,
  onSuccess,
  onClose,
}: MockPaymentModalProps) {
  const { t } = useI18n()
  const [method, setMethod] = useState<DemoMethod>('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isProcessing) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, isProcessing, onClose])

  if (!isOpen) {
    return null
  }

  function handlePay(shouldFail = false) {
    if (isProcessing) return
    setPaymentError(null)
    setIsProcessing(true)

    setTimeout(() => {
      setIsProcessing(false)
      if (shouldFail) {
        setPaymentError(t.paymentModal.failedError)
        return
      }
      const mockPaymentId = `pay_demo_${Date.now().toString(36)}`
      onSuccess(method, mockPaymentId)
    }, 150)
  }

  const methods: { id: DemoMethod; label: string; hint: string }[] = [
    { id: 'upi', label: t.paymentModal.upiTab, hint: t.paymentModal.upiHint },
    {
      id: 'card',
      label: t.paymentModal.cardTab,
      hint: t.paymentModal.cardHint,
    },
    {
      id: 'netbanking',
      label: t.paymentModal.netbankingTab,
      hint: t.paymentModal.netbankingHint,
    },
  ]

  const activeMethod = methods.find((m) => m.id === method) ?? methods[0]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-tdb-ink/60 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isProcessing) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mock-payment-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in w-full max-w-md overflow-hidden rounded-2xl border border-tdb-gold/50 bg-white shadow-2xl"
      >
        <div className="bg-tdb-primary px-6 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="mock-payment-title" className="text-base font-bold">
                {t.paymentModal.title}
              </h2>
              <p className="mt-0.5 text-xs text-tdb-sage">
                {t.paymentModal.subtitle}
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              disabled={isProcessing}
              onClick={onClose}
              aria-label={t.paymentModal.cancel}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-tdb-sage hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              &#10005;
            </button>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-tdb-ivory px-4 py-3">
            <div>
              <p className="text-xs text-tdb-muted">
                {t.paymentModal.amountLabel}
              </p>
              <p className="text-xs font-medium text-tdb-ink">{groundName}</p>
            </div>
            <p className="text-xl font-bold tabular-nums text-tdb-primary">
              &#8377;{amountInr}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.paymentModal.methodsLabel}
            className="grid grid-cols-3 gap-2"
          >
            {methods.map((item) => {
              const active = method === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  disabled={isProcessing}
                  onClick={() => setMethod(item.id)}
                  className={`min-h-[40px] rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-tdb-primary bg-tdb-sage/70 text-tdb-primary'
                      : 'border-stone-200 bg-white text-tdb-ink hover:bg-stone-50'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <p className="rounded-lg bg-stone-50 px-3 py-2.5 text-xs text-tdb-muted">
            {activeMethod?.hint}
          </p>

          {paymentError ? <ErrorBanner message={paymentError} /> : null}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => handlePay(false)}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-tdb-secondary px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              {isProcessing
                ? t.paymentModal.processing
                : t.paymentModal.payButton(amountInr)}
            </button>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handlePay(true)}
                className="text-xs font-semibold text-rose-700 underline-offset-2 hover:underline disabled:opacity-50"
              >
                {t.paymentModal.simulateFail}
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={onClose}
                className="text-xs font-semibold text-tdb-muted hover:text-tdb-ink disabled:opacity-50"
              >
                {t.paymentModal.cancel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
