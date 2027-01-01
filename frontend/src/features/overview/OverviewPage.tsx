import { useState } from 'react'
import { ClipboardList, FolderKanban, ListTodo, LoaderCircle, Plus, RotateCw, Settings2, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { StarBorder } from '@/components/reactbits/StarBorder'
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
        <AnimatedContent distance={16}>
          <SpotlightCard as="section" className="workspace-empty-state" role="alert">
            <span aria-hidden="true" className="workspace-empty-icon"><FolderKanban className="size-5" /></span>
            <h2 className="mt-5 text-lg font-semibold text-foreground">Workspaces couldn’t load</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{error}</p>
            <button className="workspace-primary-action mt-6" onClick={() => void refreshWorkspaces()} type="button">
              <RotateCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </SpotlightCard>
        </AnimatedContent>
      )}

      {!loading && loaded && !selectedWorkspace && (
        <AnimatedContent distance={16}>
          <SpotlightCard as="section" className="workspace-empty-state">
            <span aria-hidden="true" className="workspace-empty-icon"><FolderKanban className="size-5" /></span>
            <p className="eyebrow mt-5"><ShinyText text="A GOOD PLACE TO BEGIN" /></p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
              Give shared work a home.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Workspaces bring people and their shared projects together. Create one to give your team a clear place to organize its work.
            </p>
            <div className="mt-7">
              <Magnet magnetStrength={6} padding={32}>
                <StarBorder speed="4.5s">
                  <button className="workspace-primary-action rounded-full" onClick={() => setCreateOpen(true)} type="button">
                    <Plus aria-hidden="true" className="size-4" />
                    Create workspace
                  </button>
                </StarBorder>
              </Magnet>
            </div>
          </SpotlightCard>
        </AnimatedContent>
      )}

      {!loading && selectedWorkspace && (
        <div className="space-y-6">
          {error && <p className="auth-notice" role="status">Workspace list refresh failed: {error}</p>}
          <SpotlightCard aria-labelledby="selected-workspace-heading" as="section" className="workspace-overview-panel">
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
                This is the workspace currently selected in your navigation. Jump straight into your board, tasks, or team.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Magnet magnetStrength={6} padding={28}>
                  <Link className="workspace-primary-action rounded-full" to="/workspace-tasks">
                    <ClipboardList aria-hidden="true" className="size-4" /> Open board
                  </Link>
                </Magnet>
                <Link className="workspace-secondary-action rounded-full" to="/tasks">
                  <ListTodo aria-hidden="true" className="size-4" /> My tasks
                </Link>
                <Link className="workspace-secondary-action rounded-full" to="/members">
                  <UsersRound aria-hidden="true" className="size-4" /> Team members
                </Link>
                <Link className="workspace-inline-link ml-1 inline-flex items-center gap-1.5" to="/settings">
                  <Settings2 aria-hidden="true" className="size-3.5" /> Workspace settings
                </Link>
              </div>
            </div>
          </SpotlightCard>
          <AnimatedContent delayMs={80} distance={16}>
            <SpotlightCard as="section" className="rounded-3xl border border-border/80 bg-surface p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-foreground">A focused place for your team</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Workspace members share the same home for collaboration. Use the top pill bar to glide between your board, personal tasks, members, and bright theme settings.
              </p>
            </SpotlightCard>
          </AnimatedContent>
        </div>
      )}

      <CreateWorkspaceDialog onClose={() => setCreateOpen(false)} open={createOpen} />
    </section>
  )
}
