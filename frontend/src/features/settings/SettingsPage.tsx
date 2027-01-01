import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, LaptopMinimal, LoaderCircle, Moon, Palette, RotateCw, Sun, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { THEME_PALETTES } from '@/app/theme'
import type { ThemePreference } from '@/app/theme'
import { useTheme } from '@/app/useTheme'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { TiltedCard } from '@/components/reactbits/TiltedCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { DeleteWorkspaceDialog } from '@/features/workspaces/components/DeleteWorkspaceDialog'
import { updateWorkspaceSchema } from '@/features/workspaces/schemas/workspace-schemas'
import type { UpdateWorkspaceValues } from '@/features/workspaces/schemas/workspace-schemas'
import type { Workspace } from '@/features/workspaces/types/workspace'
import { ApiError } from '@/lib/api-client'
import { useWorkspace } from '@/providers/useWorkspace'

const appearanceOptions: {
  value: ThemePreference
  label: string
  description: string
  Icon: typeof Sun
}[] = [
  { value: 'light', label: 'Light', description: 'A bright canvas for daytime work.', Icon: Sun },
  { value: 'dark', label: 'Dark', description: 'A softer view in low-light spaces.', Icon: Moon },
  { value: 'system', label: 'System', description: 'Follow your device appearance.', Icon: LaptopMinimal },
]

export function SettingsPage() {
  const { selectedWorkspace, loading, loaded, error, refreshWorkspaces } = useWorkspace()
  const { preference, setPreference, palette, setPalette } = useTheme()

  return (
    <section aria-labelledby="settings-heading">
      <PageHeader
        headingId="settings-heading"
        title="Settings"
        description="Make NEXORA feel comfortable and personal in your everyday workflow."
      />

      <AnimatedContent distance={14}>
        <SpotlightCard aria-labelledby="appearance-heading" as="section" className="mb-6 max-w-4xl rounded-3xl border border-border/80 bg-surface p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground" id="appearance-heading">Appearance</h2>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-muted-foreground">
              Choose how NEXORA looks on this device. Your mode and color palette are saved automatically.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {appearanceOptions.map(({ value, label, description, Icon }) => {
            const selected = preference === value
            return (
              <li key={value}>
                <TiltedCard className="h-full" rotateAmplitude={4} scaleOnHover={1.015}>
                  <button
                    aria-pressed={selected}
                    className={`settings-mode-card${selected ? ' is-selected' : ''}`}
                    onClick={() => setPreference(value)}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`grid size-9 place-items-center rounded-xl ${selected ? 'bg-primary text-primary-foreground' : 'bg-surface-elevated text-muted-foreground'}`}>
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      {selected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2.5 py-0.5 text-[0.7rem] font-semibold text-primary">
                          <Check aria-hidden="true" className="size-3" /> Active
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-foreground">{label}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
                  </button>
                </TiltedCard>
              </li>
            )
          })}
        </ul>

        <div className="mt-8 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-elevated text-primary">
                <Palette className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground" id="palette-heading">
                  Color palette
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Bright, uplifting color themes that tint surfaces, buttons, and navigation pills.
                </p>
              </div>
            </div>
          </div>

          <ul aria-labelledby="palette-heading" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {THEME_PALETTES.map((option) => {
              const selected = palette === option.id
              return (
                <li key={option.id}>
                  <TiltedCard className="h-full" rotateAmplitude={4} scaleOnHover={1.015}>
                    <button
                      aria-label={`${option.name} color palette`}
                      aria-pressed={selected}
                      className={`palette-card${selected ? ' is-selected' : ''}`}
                      onClick={() => setPalette(option.id)}
                      type="button"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div aria-hidden="true" className="palette-swatches">
                          {option.swatches.map((color, index) => (
                            <span
                              className="palette-swatch-dot"
                              key={`${option.id}-${index}`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        {selected ? (
                          <span className="palette-active-badge">
                            <Check aria-hidden="true" className="size-3" /> Active
                          </span>
                        ) : (
                          <span className="text-[0.7rem] font-medium text-muted-foreground">Select</span>
                        )}
                      </div>
                      <div
                        aria-hidden="true"
                        className="palette-preview-bar"
                        style={{ backgroundColor: option.swatches[2] }}
                      >
                        <span className="palette-preview-pill" style={{ backgroundColor: option.swatches[0] }} />
                        <span className="palette-preview-chip" style={{ backgroundColor: option.swatches[1] }} />
                        <span className="palette-preview-chip opacity-60" style={{ backgroundColor: option.swatches[1] }} />
                      </div>
                      <span className="mt-3 block text-sm font-semibold text-foreground">{option.name}</span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span>
                    </button>
                  </TiltedCard>
                </li>
              )
            })}
          </ul>
        </div>
        </SpotlightCard>
      </AnimatedContent>

      <AnimatedContent delayMs={80} distance={14}>
        <SpotlightCard aria-labelledby="workspace-settings-heading" as="section" className="max-w-4xl rounded-3xl border border-border/80 bg-surface p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="eyebrow"><ShinyText text="SELECTED WORKSPACE" /></p>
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
        </SpotlightCard>
      </AnimatedContent>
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
            className="auth-input min-h-12 w-full rounded-xl border border-input bg-surface px-3.5 text-sm text-foreground disabled:opacity-70"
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
            className="auth-input min-h-28 w-full resize-y rounded-xl border border-input bg-surface px-3.5 py-3 text-sm text-foreground disabled:opacity-70"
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
            <Magnet magnetStrength={6} padding={24}>
              <button className="workspace-primary-action justify-center" disabled={!isDirty || isSubmitting} type="submit">
                {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                {isSubmitting ? 'Saving…' : 'Save changes'}
              </button>
            </Magnet>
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
