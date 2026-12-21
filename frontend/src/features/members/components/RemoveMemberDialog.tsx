import { useEffect, useId, useRef, useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { ApiError } from '@/lib/api-client'

type RemoveMemberDialogProps = {
  memberName: string
  onClose: () => void
  onRemove: () => Promise<unknown>
  open: boolean
  isSelf: boolean
}

export function RemoveMemberDialog({ memberName, onClose, onRemove, open, isSelf }: RemoveMemberDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState(false)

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
    if (removing) return
    setError('')
    onClose()
  }

  const confirm = async () => {
    setError('')
    setRemoving(true)
    try {
      await onRemove()
      onClose()
    } catch (requestError) {
      setError(requestError instanceof ApiError
        ? requestError.message
        : 'Member could not be removed. Please try again.')
    } finally {
      setRemoving(false)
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
            <p className="eyebrow">WORKSPACE MEMBERS</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={titleId}>
              {isSelf ? 'Remove yourself?' : 'Remove this member?'}
            </h2>
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={removing} onClick={close} type="button">
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>
        <p className="text-sm leading-6 text-muted-foreground">
          {isSelf ? (
            <>You will lose access to this workspace when you remove yourself.</>
          ) : (
            <><strong className="font-semibold text-foreground">{memberName}</strong> will lose access to this workspace. Tasks assigned to them will be unassigned.</>
          )}
        </p>
        {isSelf && <p className="mt-3 text-sm leading-6 text-muted-foreground">Tasks assigned to you will also be unassigned.</p>}
        {error && <p className="auth-error mt-4" role="alert">{error}</p>}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="dialog-secondary-button" disabled={removing} onClick={close} ref={cancelRef} type="button">Keep member</button>
          <button className="dialog-danger-button" disabled={removing} onClick={() => void confirm()} type="button">
            {removing && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {removing ? 'Removing…' : isSelf ? 'Remove yourself' : 'Remove member'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
