import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LaptopMinimal, LoaderCircle, Moon, RotateCw, Sun, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/PageHeader'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { DeleteWorkspaceDialog } from '@/features/workspaces/components/DeleteWorkspaceDialog'
import { updateWorkspaceSchema } from '@/features/workspaces/schemas/workspace-schemas'
import type { UpdateWorkspaceValues } from '@/features/workspaces/schemas/workspace-schemas'
import type { Workspace } from '@/features/workspaces/types/workspace'
import { ApiError } from '@/lib/api-client'
import { useWorkspace } from '@/providers/useWorkspace'

const appearanceOptions = [
  { label: 'Light', description: 'A bright canvas for daytime work.', Icon: Sun },
  { label: 'Dark', description: 'A softer view in low-light spaces.', Icon: Moon },
  { label: 'System', description: 'Follow your device appearance.', Icon: LaptopMinimal },
]

export function SettingsPage() {
  const { selectedWorkspace, loading, loaded, error, refreshWorkspaces } = useWorkspace()
  return (
    <section aria-labelledby="settings-heading">
      <PageHeader
        headingId="settings-heading"
        title="Settings"
        description="Make NEXORA feel comfortable in your everyday workflow."
      />

      <section
        aria-labelledby="appearance-heading"
        className="mb-6 max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground" id="appearance-heading">Appearance</h2>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-muted-foreground">
              Choose how NEXORA looks on this device. Your choice is saved for your next visit.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {appearanceOptions.map(({ label, description, Icon }) => (
            <li className="rounded-xl border border-border bg-background p-4" key={label}>
              <span className="grid size-9 place-items-center rounded-lg bg-surface-elevated text-muted-foreground">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="mt-4 text-sm font-medium text-foreground">{label}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="workspace-settings-heading" className="max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="eyebrow">SELECTED WORKSPACE</p>
            <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground" id="workspace-settings-heading">Workspace information</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              {selectedWorkspace ? 'Details shared with people who belong to this workspace.' : 'Choose a workspace to view its information and permissions.'}
            </p>
          </div>
          {selectedWorkspace && (
            <Link className="workspace-secondary-action" to="/members">Manage members</Link>
          )}
        </div>

        {loading && (
          <div aria-live="polite" className="workspace-loading-state mt-5">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
            <span>Loading workspace information…</span>
          </div>
        )}
        {!loading && error && !loaded && (
          <div className="pt-5">
            <p className="text-sm text-destructive" role="alert">{error}</p>
            <button className="workspace-secondary-action mt-4" onClick={() => void refreshWorkspaces()} type="button">
              <RotateCw aria-hidden="true" className="size-4" /> Try again
            </button>
          </div>
        )}
        {!loading && error && loaded && <p className="auth-notice mt-5" role="status">Workspace list refresh failed: {error}</p>}
        {!loading && loaded && !selectedWorkspace && (
          <p className="pt-5 text-sm leading-6 text-muted-foreground">
            No workspace is selected. Use the workspace switcher to create one or choose an available workspace.
          </p>
        )}
        {!loading && selectedWorkspace && <WorkspaceInformation key={selectedWorkspace._id} workspace={selectedWorkspace} />}
      </section>
    </section>
  )
}

function WorkspaceInformation({ workspace }: { workspace: Workspace }) {
  const { updateWorkspace } = useWorkspace()
  const [submitError, setSubmitError] = useState('')
  const [saved, setSaved] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const isOwner = workspace.role === 'OWNER'
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting, isDirty } } = useForm<UpdateWorkspaceValues>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: { name: workspace.name, description: workspace.description ?? '' },
  })

  const onSubmit = async (values: UpdateWorkspaceValues) => {
    setSubmitError('')
    setSaved(false)
    try {
      const updated = await updateWorkspace(workspace._id, values)
      reset({ name: updated.name, description: updated.description ?? '' })
      setSaved(true)
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        for (const fieldError of requestError.fieldErrors) {
          if (fieldError.field === 'name' || fieldError.field === 'description') {
            setError(fieldError.field, { message: fieldError.message })
          }
        }
        setSubmitError(requestError.message)
      } else {
        setSubmitError('Workspace information could not be saved. Please try again.')
      }
    }
  }

  return (
    <div className="pt-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-foreground">{workspace.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">You are a {isOwner ? 'workspace owner' : 'workspace member'}.</p>
        </div>
        <span className="workspace-role-badge">{isOwner ? 'Owner' : 'Member'}</span>
      </div>

      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        {submitError && <p className="auth-error" role="alert">{submitError}</p>}
        {saved && <p className="auth-notice" role="status">Workspace information saved.</p>}
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground" htmlFor="settings-workspace-name">Workspace name</label>
          <input
            aria-describedby={errors.name ? 'settings-workspace-name-error' : undefined}
            aria-invalid={!!errors.name}
            className="auth-input min-h-12 w-full rounded-lg border border-input bg-surface px-3.5 text-sm text-foreground disabled:opacity-70"
            id="settings-workspace-name"
            readOnly={!isOwner}
            {...register('name')}
          />
          {errors.name && <p className="mt-1.5 text-xs text-destructive" id="settings-workspace-name-error">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground" htmlFor="settings-workspace-description">Description</label>
          <textarea
            aria-describedby={errors.description ? 'settings-workspace-description-error' : undefined}
            aria-invalid={!!errors.description}
            className="auth-input min-h-28 w-full resize-y rounded-lg border border-input bg-surface px-3.5 py-3 text-sm text-foreground disabled:opacity-70"
            id="settings-workspace-description"
            readOnly={!isOwner}
            {...register('description')}
          />
          {errors.description && <p className="mt-1.5 text-xs text-destructive" id="settings-workspace-description-error">{errors.description.message}</p>}
        </div>
        {isOwner ? (
          <div className="flex flex-col gap-5 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button className="workspace-danger-action justify-center sm:justify-start" onClick={() => setDeleteOpen(true)} type="button">
              <Trash2 aria-hidden="true" className="size-4" /> Delete workspace
            </button>
            <button className="workspace-primary-action justify-center" disabled={!isDirty || isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        ) : (
          <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
            Only workspace owners can change these details or delete this workspace.
          </p>
        )}
      </form>
      {isOwner && (
        <DeleteWorkspaceDialog
          name={workspace.name}
          onClose={() => setDeleteOpen(false)}
          open={deleteOpen}
          workspaceId={workspace._id}
        />
      )}
    </div>
  )
}
