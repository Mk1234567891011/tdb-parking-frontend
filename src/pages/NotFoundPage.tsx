import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <section>
      <PageHeader
        title="Page Not Found"
        subtitle="The requested route does not exist in this portal."
      />
      <Link
        to="/"
        className="inline-flex items-center rounded-lg bg-tdb-maroon px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-tdb-maroon-dark"
      >
        Return to Home
      </Link>
    </section>
  )
}
