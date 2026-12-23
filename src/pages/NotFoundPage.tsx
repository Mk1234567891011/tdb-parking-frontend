import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { useI18n } from '@/i18n/I18nContext'

export function NotFoundPage() {
  const { t } = useI18n()

  return (
    <section>
      <PageHeader title={t.notFound.title} subtitle={t.notFound.subtitle} />
      <Link
        to="/"
        className="inline-flex items-center rounded-lg bg-tdb-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-tdb-primary-dark"
      >
        {t.notFound.returnHome}
      </Link>
    </section>
  )
}
