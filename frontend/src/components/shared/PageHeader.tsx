type PageHeaderProps = {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="mb-8 sm:mb-10">
      <p className="eyebrow mb-3">NEXORA / WORKSPACE</p>
      <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        {description}
      </p>
    </header>
  )
}
