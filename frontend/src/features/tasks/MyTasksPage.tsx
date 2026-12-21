import { ListTodo } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'

export function MyTasksPage() {
  return (
    <section aria-labelledby="tasks-heading">
      <PageHeader
        headingId="tasks-heading"
        title="My Tasks"
        description="A focused place for the work assigned to you."
      />

      <section
        aria-labelledby="tasks-empty-heading"
        className="rounded-2xl border border-border bg-surface px-6 py-14 text-center sm:px-10 sm:py-20"
      >
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-surface-elevated text-muted-foreground">
          <ListTodo aria-hidden="true" className="size-5" />
        </span>
        <h2
          className="mt-5 text-lg font-semibold tracking-[-0.025em] text-foreground"
          id="tasks-empty-heading"
        >
          Your assigned tasks will appear here
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Connect a workspace to see work assigned to you. There are no task
          details to show yet.
        </p>
      </section>
    </section>
  )
}
