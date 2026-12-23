import { PageHeader } from '@/components/ui/PageHeader'
import { ParkingBookingFlow } from '@/features/booking/ParkingBookingFlow'

export function HomePage() {
  return (
    <section>
      <PageHeader
        title="Pilgrim Vehicle Parking Portal"
        subtitle="Select a Travancore Devaswom Board parking ground, date, and time window to reserve your pilgrim parking spaces."
      />
      <ParkingBookingFlow />
    </section>
  )
}
