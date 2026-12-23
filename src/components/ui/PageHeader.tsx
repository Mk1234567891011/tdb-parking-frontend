interface PageHeaderProps {
  title: string
  subtitle?: string
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="mb-6 border-b border-stone-200 pb-4">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-1 text-sm text-stone-600 sm:text-base">{subtitle}</p>
      ) : null}
    </div>
  )
}
