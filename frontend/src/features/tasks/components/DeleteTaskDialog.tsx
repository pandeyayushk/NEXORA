import { useEffect, useId, useRef, useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { ApiError } from '@/lib/api-client'
import type { DeletableTask } from '@/features/tasks/types/task'

type DeleteTaskDialogProps = {
  task: DeletableTask | null
  onClose: () => void
  onDelete: (taskId: string) => Promise<void>
}

export function DeleteTaskDialog({ task, onClose, onDelete }: DeleteTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (task && !dialog.open) dialog.showModal()
    else if (!task && dialog.open) dialog.close()
    setError('')
  }, [task])

  const close = () => { if (!deleting) onClose() }
  const confirm = async () => {
    if (!task) return
    setDeleting(true)
    setError('')
    try {
      await onDelete(task._id)
      onClose()
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : 'Task could not be deleted. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <dialog
      aria-labelledby={`${id}-title`}
      className="workspace-dialog"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === dialogRef.current) close() }}
      ref={dialogRef}
    >
      <div className="workspace-dialog-content">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">TASK ACTION</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={`${id}-title`}>Delete task?</h2>
            <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">
              "{task?.title}" will be permanently removed from this workspace.
            </p>
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={deleting} onClick={close} type="button"><X aria-hidden="true" className="size-4" /></button>
        </header>
        {error && <p className="mb-4 auth-error" role="alert">{error}</p>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="dialog-secondary-button" disabled={deleting} onClick={close} type="button">Cancel</button>
          <button className="dialog-danger-button" disabled={deleting} onClick={() => void confirm()} type="button">
            {deleting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {deleting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
