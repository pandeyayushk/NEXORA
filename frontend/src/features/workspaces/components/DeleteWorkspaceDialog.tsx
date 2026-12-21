import { useEffect, useId, useRef, useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { ApiError } from '@/lib/api-client'
import { useWorkspace } from '@/providers/useWorkspace'

type DeleteWorkspaceDialogProps = {
  name: string
  onClose: () => void
  open: boolean
  workspaceId: string
}

export function DeleteWorkspaceDialog({ name, onClose, open, workspaceId }: DeleteWorkspaceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const { deleteWorkspace } = useWorkspace()
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      window.requestAnimationFrame(() => cancelRef.current?.focus())
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const close = () => {
    if (isDeleting) return
    setError('')
    onClose()
  }

  const confirmDelete = async () => {
    setError('')
    setIsDeleting(true)
    try {
      await deleteWorkspace(workspaceId)
      onClose()
    } catch (requestError) {
      setError(requestError instanceof ApiError
        ? requestError.message
        : 'Workspace could not be deleted. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <dialog
      aria-labelledby={titleId}
      className="workspace-dialog workspace-delete-dialog"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === dialogRef.current) close() }}
      ref={dialogRef}
    >
      <div className="workspace-dialog-content">
        <header className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">WORKSPACE SETTINGS</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={titleId}>Delete workspace?</h2>
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={isDeleting} onClick={close} type="button">
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>
        <p className="text-sm leading-6 text-muted-foreground">
          This will permanently delete <strong className="font-semibold text-foreground">{name}</strong>, along with its memberships and tasks. This action cannot be undone.
        </p>
        {error && <p className="auth-error mt-4" role="alert">{error}</p>}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="dialog-secondary-button" disabled={isDeleting} onClick={close} ref={cancelRef} type="button">Keep workspace</button>
          <button className="dialog-danger-button" disabled={isDeleting} onClick={() => void confirmDelete()} type="button">
            {isDeleting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {isDeleting ? 'Deleting workspace…' : 'Delete workspace'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
