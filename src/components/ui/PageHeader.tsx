interface PageHeaderProps {
  title: string
  subtitle?: string
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="mb-6 border-b border-stone-200/80 pb-4">
      <h1 className="text-2xl font-bold leading-tight tracking-tight text-tdb-ink sm:text-3xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-1.5 text-sm leading-relaxed text-tdb-muted sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  )
}
