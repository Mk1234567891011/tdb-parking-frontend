import { PageHeader } from '@/components/ui/PageHeader'
import { MyBookingsView } from '@/features/bookings/MyBookingsView'
import { useI18n } from '@/i18n/I18nContext'

export function MyBookingsPage() {
  const { t } = useI18n()

  return (
    <section>
      <PageHeader title={t.myBookings.title} subtitle={t.myBookings.subtitle} />
      <MyBookingsView />
    </section>
  )
}
