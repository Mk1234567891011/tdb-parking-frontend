import { PageHeader } from '@/components/ui/PageHeader'
import { ParkingBookingFlow } from '@/features/booking/ParkingBookingFlow'
import { useI18n } from '@/i18n/I18nContext'

export function HomePage() {
  const { t } = useI18n()

  return (
    <section>
      <PageHeader title={t.home.title} subtitle={t.home.subtitle} />
      <ParkingBookingFlow />
    </section>
  )
}
