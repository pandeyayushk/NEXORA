import { useState } from 'react'
import { LoaderCircle, Plus, RotateCw, UsersRound } from 'lucide-react'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { AddMemberDialog } from '@/features/members/components/AddMemberDialog'
import { MemberList } from '@/features/members/components/MemberList'
import { useWorkspaceMembers } from '@/features/members/hooks/useWorkspaceMembers'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'

export function MembersPage() {
  const { user } = useAuth()
  const {
    selectedWorkspace,
    loading: workspacesLoading,
    loaded: workspacesLoaded,
    error: workspaceError,
    refreshWorkspaces,
  } = useWorkspace()
  const workspaceId = selectedWorkspace?._id ?? null
  const {
    members,
    loading,
    loaded,
    error,
    refresh,
    addMember,
    updateMemberRole,
    removeMember,
  } = useWorkspaceMembers(workspaceId)
  const [addOpen, setAddOpen] = useState(false)
  const [pendingMemberId, setPendingMemberId] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')
  const userId = user?._id ?? user?.id ?? null
  const isOwner = selectedWorkspace?.role === 'OWNER'
  const ownerCount = members.filter((member) => member.role === 'OWNER').length

  const handleRoleChange = async (memberId: string, role: 'OWNER' | 'MEMBER') => {
    setPendingMemberId(memberId)
    setActionError('')
    try {
      await updateMemberRole(memberId, role)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Member role could not be updated.')
    } finally {
      setPendingMemberId(null)
    }
  }

  const handleRemove = (memberId: string) => {
    setActionError('')
    return removeMember(memberId)
  }

  return (
    <section aria-labelledby="members-heading">
      <PageHeader
        headingId="members-heading"
        title="Members"
        description={selectedWorkspace
          ? `People collaborating in ${selectedWorkspace.name}.`
          : 'People who share work in your selected workspace.'}
      />

      {workspacesLoading && !selectedWorkspace && <MemberPageLoading label="Loading workspace…" />}
      {!workspacesLoading && workspaceError && !workspacesLoaded && (
        <MemberPageError message={workspaceError} onRetry={() => void refreshWorkspaces()} />
      )}
      {!workspacesLoading && workspacesLoaded && !selectedWorkspace && (
        <MemberEmptyState
          description="Choose a workspace from the switcher to see and manage the people collaborating there."
          title="Select a workspace"
        />
      )}

      {selectedWorkspace && (
        <>
          <header className="members-page-toolbar">
            <div className="min-w-0">
              <p className="eyebrow mb-2"><ShinyText text="CURRENT WORKSPACE" /></p>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-xl font-semibold tracking-[-0.035em] text-foreground">{selectedWorkspace.name}</h2>
                <span className="workspace-role-badge">{isOwner ? 'Owner' : 'Member'}</span>
              </div>
              <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">
                {loaded ? `${members.length} ${members.length === 1 ? 'member' : 'members'}` : 'Workspace people'}
              </p>
            </div>
            {isOwner && (
              <Magnet magnetStrength={6} padding={24}>
                <button className="workspace-primary-action" disabled={loading} onClick={() => setAddOpen(true)} type="button">
                  <Plus aria-hidden="true" className="size-4" /> Add member
                </button>
              </Magnet>
            )}
          </header>

          {actionError && <p className="auth-error mb-4" role="alert">{actionError}</p>}
          {loading && <MemberListSkeleton />}
          {!loading && error && !loaded && <MemberPageError message={error} onRetry={() => void refresh()} />}
          {!loading && error && loaded && <p className="auth-notice mb-4" role="status">Member list refresh failed: {error}</p>}

          {!loading && loaded && members.length === 0 && (
            <MemberEmptyState
              description={isOwner
                ? 'Add an existing NEXORA account when someone is ready to collaborate in this workspace.'
                : 'No member information is available for this workspace yet.'}
              title="No members to show"
            />
          )}

          {!loading && loaded && members.length > 0 && (
            <AnimatedContent distance={14}>
              <SpotlightCard aria-label={`${members.length} workspace members`} as="section" className="member-list-section">
                <div className="member-list-heading" aria-hidden="true">
                  <span>People</span>
                  <span>Role</span>
                  {isOwner && <span className="member-actions-heading">Actions</span>}
                </div>
                <MemberList
                  currentUserId={userId}
                  isWorkspaceOwner={isOwner}
                  members={members}
                  onRemove={handleRemove}
                  onRoleChange={handleRoleChange}
                  ownerCount={ownerCount}
                  pendingMemberId={pendingMemberId}
                />
              </SpotlightCard>
            </AnimatedContent>
          )}

          {isOwner && (
            <AddMemberDialog
              onAdd={addMember}
              onClose={() => setAddOpen(false)}
              open={addOpen}
              workspaceName={selectedWorkspace.name}
            />
          )}
        </>
      )}
    </section>
  )
}

function MemberEmptyState({ description, title }: { description: string; title: string }) {
  return (
    <SpotlightCard as="section" className="workspace-empty-state">
      <span aria-hidden="true" className="workspace-empty-icon"><UsersRound className="size-5" /></span>
      <h2 className="mt-5 text-lg font-semibold text-foreground">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
    </SpotlightCard>
  )
}

function MemberPageLoading({ label }: { label: string }) {
  return (
    <div aria-live="polite" className="workspace-loading-state">
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
      <span>{label}</span>
    </div>
  )
}

function MemberPageError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="workspace-empty-state" role="alert">
      <span aria-hidden="true" className="workspace-empty-icon"><UsersRound className="size-5" /></span>
      <h2 className="mt-5 text-lg font-semibold text-foreground">Members couldn’t load</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{message}</p>
      <button className="workspace-primary-action mt-6" onClick={onRetry} type="button">
        <RotateCw aria-hidden="true" className="size-4" /> Try again
      </button>
    </section>
  )
}

function MemberListSkeleton() {
  return (
    <div aria-label="Loading workspace members" className="member-list-skeleton" role="status">
      {Array.from({ length: 3 }, (_, index) => (
        <div className="member-skeleton-row" key={index}>
          <span className="member-skeleton-avatar" />
          <span className="member-skeleton-copy" />
          <span className="member-skeleton-role" />
        </div>
      ))}
    </div>
  )
}
