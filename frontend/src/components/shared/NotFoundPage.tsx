import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from './PageHeader'

export function NotFoundPage() {
  return (
    <section>
      <PageHeader
        title="This page isn’t here"
        description="The address may be out of date, or the page may have moved."
      />
      <Link
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        to="/"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Return to overview
      </Link>
    </section>
  )
}
