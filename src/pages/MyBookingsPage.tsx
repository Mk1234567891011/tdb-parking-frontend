import { PageHeader } from '@/components/ui/PageHeader'
import { MyBookingsView } from '@/features/bookings/MyBookingsView'

export function MyBookingsPage() {
  return (
    <section>
      <PageHeader
        title="My Bookings"
        subtitle="Search your pilgrim parking reservations by phone number. All dates and times are shown in IST (Asia/Kolkata)."
      />
      <MyBookingsView />
    </section>
  )
}
