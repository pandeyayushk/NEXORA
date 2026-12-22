import { ArrowRight, ListTodo } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { useWorkspace } from '@/providers/useWorkspace'

export function MyTasksPage() {
  const { selectedWorkspace } = useWorkspace()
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
          Your cross-workspace task list is not available yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          The backend currently lists tasks within one workspace at a time and has no assigned-to-me endpoint across workspaces. You can view the selected workspace board without waiting for that API.
        </p>
        {selectedWorkspace && (
          <Link className="dialog-primary-button mt-6" to="/workspace-tasks">
            Open {selectedWorkspace.name} board <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </section>
    </section>
  )
}
