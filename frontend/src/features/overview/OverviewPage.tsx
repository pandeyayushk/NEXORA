import { ArrowRight, FolderKanban, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'

export function OverviewPage() {
  return (
    <section aria-labelledby="overview-heading">
      <PageHeader
        headingId="overview-heading"
        title="Overview"
        description="A clear, considered view of the work your team is moving forward."
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="grid gap-10 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center lg:p-12">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
              <Sparkles aria-hidden="true" className="size-4" />
              A good place to begin
            </p>
            <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.05em] text-foreground sm:text-4xl">
              Make space for the work that matters.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Your team's workspace will bring projects and shared work into
              focus. Once connected, this is where it will come together.
            </p>
            <Link
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              to="/tasks"
            >
              Go to My Tasks
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div aria-hidden="true" className="welcome-mark">
            <span className="welcome-mark-orbit welcome-mark-orbit-outer" />
            <span className="welcome-mark-orbit welcome-mark-orbit-inner" />
            <span className="welcome-mark-core">
              <FolderKanban className="size-8" strokeWidth={1.5} />
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="workspace-empty-heading"
        className="mt-6 rounded-2xl border border-border bg-surface px-6 py-10 text-center sm:px-10 sm:py-14"
      >
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-surface-elevated text-muted-foreground">
          <FolderKanban aria-hidden="true" className="size-5" />
        </span>
        <h2
          className="mt-5 text-lg font-semibold tracking-[-0.025em] text-foreground"
          id="workspace-empty-heading"
        >
          Your workspace is ready when you are
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          Workspace content will appear here after a workspace is connected.
          Nothing has been added yet.
        </p>
      </section>
    </section>
  )
}
