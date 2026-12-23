import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ParkingBookingFlow } from '@/features/booking/ParkingBookingFlow'
import { useI18n } from '@/i18n/I18nContext'

export function HomePage() {
  const { t } = useI18n()
  const [heroImageError, setHeroImageError] = useState(false)

  const trustPills = [
    t.home.trustInstantPass,
    t.home.trustIstVerified,
    t.home.trustFreeCancel,
  ]

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="hero-heading"
        className="animate-fade-in-up relative overflow-hidden rounded-2xl border border-tdb-gold/50 bg-tdb-primary text-white shadow-md"
      >
        {!heroImageError ? (
          <img
            src="/images/devaswom-hero.jpg"
            alt="Traditional Kerala temple courtyard with glowing brass oil lamps and misty Western Ghats hills at sunrise"
            decoding="async"
            onError={() => setHeroImageError(true)}
            className="animate-ken-burns absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : null}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-tdb-primary-dark/95 via-tdb-primary/85 to-tdb-primary-dark/60"
        />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-tdb-gold/60 bg-tdb-primary-dark/80 px-3 py-1 text-xs font-semibold text-tdb-gold backdrop-blur-[2px]">
              {t.home.eyebrow}
            </span>
            <h1
              id="hero-heading"
              className="mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl"
            >
              {t.home.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-tdb-sage sm:text-base">
              {t.home.subtitle}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {trustPills.map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/20 px-2.5 py-1 text-xs font-medium text-tdb-ivory backdrop-blur-[2px]"
                >
                  <span aria-hidden="true" className="text-tdb-gold">
                    &#10003;
                  </span>
                  {pill}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#step-1-heading"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-tdb-gold px-5 py-2.5 text-sm font-bold text-tdb-ink shadow-sm transition-all hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t.header.bookParking}
              </a>
              <Link
                to="/bookings"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-[2px] transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t.header.myBookings}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div id="booking-flow">
        <ParkingBookingFlow />
      </div>
    </div>
  )
}
