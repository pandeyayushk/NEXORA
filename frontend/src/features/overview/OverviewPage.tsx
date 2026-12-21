import { useState } from 'react'
import { FolderKanban, LoaderCircle, Plus, RotateCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog'
import { useWorkspace } from '@/providers/useWorkspace'

export function OverviewPage() {
  const { selectedWorkspace, loading, loaded, error, refreshWorkspaces } = useWorkspace()
  const [createOpen, setCreateOpen] = useState(false)

  return (
    <section aria-labelledby="overview-heading">
      <PageHeader
        headingId="overview-heading"
        title="Overview"
        description="A clear, considered view of the work your team is moving forward."
      />

      {loading && (
        <div aria-live="polite" className="workspace-loading-state">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
          <span>Loading your workspaces…</span>
        </div>
      )}

      {!loading && error && !loaded && (
        <section className="workspace-empty-state" role="alert">
          <span aria-hidden="true" className="workspace-empty-icon"><FolderKanban className="size-5" /></span>
          <h2 className="mt-5 text-lg font-semibold text-foreground">Workspaces couldn’t load</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{error}</p>
          <button className="workspace-primary-action mt-6" onClick={() => void refreshWorkspaces()} type="button">
            <RotateCw aria-hidden="true" className="size-4" />
            Try again
          </button>
        </section>
      )}

      {!loading && loaded && !selectedWorkspace && (
        <section className="workspace-empty-state">
          <span aria-hidden="true" className="workspace-empty-icon"><FolderKanban className="size-5" /></span>
          <p className="eyebrow mt-5">A GOOD PLACE TO BEGIN</p>
          <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
            Give shared work a home.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Workspaces bring people and their shared projects together. Create one to give your team a clear place to organize its work.
          </p>
          <button className="workspace-primary-action mt-7" onClick={() => setCreateOpen(true)} type="button">
            <Plus aria-hidden="true" className="size-4" />
            Create workspace
          </button>
        </section>
      )}

      {!loading && selectedWorkspace && (
        <div className="space-y-6">
          {error && <p className="auth-notice" role="status">Workspace list refresh failed: {error}</p>}
          <section aria-labelledby="selected-workspace-heading" className="workspace-overview-panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow mb-0">CURRENT WORKSPACE</p>
              <span className="workspace-role-badge">{selectedWorkspace.role === 'OWNER' ? 'Owner' : 'Member'}</span>
            </div>
            <div className="mt-7 flex items-start gap-4">
              <span aria-hidden="true" className="workspace-overview-icon"><FolderKanban className="size-6" /></span>
              <div className="min-w-0">
                <h2 className="break-words text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl" id="selected-workspace-heading">
                  {selectedWorkspace.name}
                </h2>
                <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground sm:text-base">
                  {selectedWorkspace.description || 'No description has been added to this workspace yet.'}
                </p>
              </div>
            </div>
            <div className="mt-8 border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">
                This is the workspace currently selected in your navigation. Shared work will be organized here.
              </p>
              <Link className="workspace-inline-link mt-4 inline-flex" to="/settings">Workspace settings</Link>
            </div>
          </section>
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-foreground">A focused place for your team</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Workspace members share the same home for collaboration. Task and member tools will appear here as those parts of NEXORA are connected.
            </p>
          </section>
        </div>
      )}

      <CreateWorkspaceDialog onClose={() => setCreateOpen(false)} open={createOpen} />
    </section>
  )
}
