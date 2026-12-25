import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, LoaderCircle, PanelsTopLeft, Plus } from 'lucide-react'
import { useWorkspace } from '@/providers/useWorkspace'
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog'

type WorkspaceSwitcherProps = {
  compact?: boolean
}

export function WorkspaceSwitcher({ compact = false }: WorkspaceSwitcherProps) {
  const { workspaces, selectedWorkspace, loading, loaded, error, selectWorkspace, refreshWorkspaces } = useWorkspace()
  const [open, setOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const options = optionRefs.current.filter((option): option is HTMLButtonElement => option !== null)
    if (options.length === 0) return
    event.preventDefault()
    const currentIndex = options.indexOf(document.activeElement as HTMLButtonElement)
    const direction = event.key === 'ArrowDown' ? 1 : -1
    options[(currentIndex + direction + options.length) % options.length]?.focus()
  }

  const openCreateDialog = () => {
    setOpen(false)
    setDialogOpen(true)
  }

  return (
    <>
      <div className={compact ? 'workspace-switcher-compact' : 'workspace-switcher'} ref={rootRef}>
        {!compact && <p className="workspace-switcher-label">Workspace</p>}
        <button
          aria-controls={panelId}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={compact ? 'workspace-switcher-pill-trigger' : 'workspace-switcher-trigger'}
          disabled={loading}
          onClick={() => setOpen((current) => !current)}
          ref={triggerRef}
          type="button"
        >
          <span aria-hidden="true" className={compact ? 'workspace-switcher-pill-icon' : 'workspace-switcher-icon'}>
            {loading ? <LoaderCircle className="size-4 animate-spin" /> : <PanelsTopLeft className="size-4" />}
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block truncate text-xs font-semibold text-foreground">
              {loading ? 'Loading workspaces…' : selectedWorkspace?.name ?? 'No workspace selected'}
            </span>
            <span className={compact ? 'sr-only' : 'mt-0.5 block truncate text-[0.68rem] text-muted-foreground'}>
              {loading ? 'Getting your workspaces' : selectedWorkspace ? 'Current workspace' : 'Select or create a workspace'}
            </span>
          </span>
          {!loading && <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />}
        </button>

        {open && (
          <div
            aria-label="Choose a workspace"
            className="workspace-switcher-popover"
            id={panelId}
            onKeyDown={handleKeyDown}
            role="dialog"
          >
            <p className="workspace-popover-heading">Your workspaces</p>
            {error && (
              <div className="px-3 py-3">
                <p className="text-xs leading-5 text-destructive" role="alert">{error}</p>
                <button className="workspace-popover-action mt-3" onClick={() => void refreshWorkspaces()} type="button">Try again</button>
              </div>
            )}
            {loaded && workspaces.length === 0 && (
              <p className="px-3 py-3 text-xs leading-5 text-muted-foreground">
                No workspaces yet. Create one to give shared work a home.
              </p>
            )}
            <div className="max-h-64 overflow-y-auto">
              {workspaces.map((workspace, index) => (
                <button
                  aria-current={workspace._id === selectedWorkspace?._id ? 'true' : undefined}
                  aria-label={`${workspace.name}${workspace.role === 'OWNER' ? ', owner' : ', member'}`}
                  className={`workspace-option${workspace._id === selectedWorkspace?._id ? ' is-selected' : ''}`}
                  key={workspace._id}
                  onClick={() => {
                    selectWorkspace(workspace._id)
                    setOpen(false)
                  }}
                  ref={(element) => { optionRefs.current[index] = element }}
                  type="button"
                >
                  <span aria-hidden="true" className="workspace-option-icon"><PanelsTopLeft className="size-4" /></span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-medium">{workspace.name}</span>
                    <span className="block text-xs text-muted-foreground">{workspace.role === 'OWNER' ? 'Owner' : 'Member'}</span>
                  </span>
                  {workspace._id === selectedWorkspace?._id && <Check aria-hidden="true" className="size-4 text-primary" />}
                </button>
              ))}
            </div>
            <div className="workspace-popover-divider" />
            <button className="workspace-popover-action" onClick={openCreateDialog} type="button">
              <Plus aria-hidden="true" className="size-4" />
              Create workspace
            </button>
          </div>
        )}
      </div>
      <CreateWorkspaceDialog onClose={() => setDialogOpen(false)} open={dialogOpen} />
    </>
  )
}
