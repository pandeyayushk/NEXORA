import { PageHeader } from './PageHeader'

type RouteScaffoldPageProps = {
  title: string
  description: string
}

export function RouteScaffoldPage({ title, description }: RouteScaffoldPageProps) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <p className="mt-8 rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
        This route is ready for its workspace content.
      </p>
    </>
  )
}
