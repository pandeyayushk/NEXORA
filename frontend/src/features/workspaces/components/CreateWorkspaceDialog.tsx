import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/lib/api-client'
import { useWorkspace } from '@/providers/useWorkspace'
import { createWorkspaceSchema } from '../schemas/workspace-schemas'
import type { CreateWorkspaceValues } from '../schemas/workspace-schemas'

type CreateWorkspaceDialogProps = {
  open: boolean
  onClose: () => void
}

export function CreateWorkspaceDialog({ open, onClose }: CreateWorkspaceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const dialogId = useId()
  const nameId = `${dialogId}-name`
  const descriptionId = `${dialogId}-description`
  const { createWorkspace } = useWorkspace()
  const [submitError, setSubmitError] = useState('')
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<CreateWorkspaceValues>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: { name: '', description: '' },
  })
  const nameField = register('name', { onChange: () => setSubmitError('') })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      window.requestAnimationFrame(() => titleRef.current?.focus())
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleClose = () => {
    if (isSubmitting) return
    setSubmitError('')
    reset()
    onClose()
  }

  const onSubmit = async ({ name, description }: CreateWorkspaceValues) => {
    setSubmitError('')
    try {
      await createWorkspace({ name, ...(description ? { description } : {}) })
      reset()
      onClose()
    } catch (error) {
      if (error instanceof ApiError) {
        for (const fieldError of error.fieldErrors) {
          if (fieldError.field === 'name' || fieldError.field === 'description') {
            setError(fieldError.field, { message: fieldError.message })
          }
        }
        setSubmitError(error.message)
      } else {
        setSubmitError(error instanceof Error ? error.message : 'Workspace could not be created.')
      }
    }
  }

  return (
    <dialog
      aria-labelledby={`${dialogId}-title`}
      className="workspace-dialog"
      onCancel={(event) => { event.preventDefault(); handleClose() }}
      onClick={(event) => {
        if (event.target === dialogRef.current) handleClose()
      }}
      ref={dialogRef}
    >
      <div className="workspace-dialog-content">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">A SHARED PLACE TO BEGIN</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={`${dialogId}-title`}>
              Create a workspace
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Give your team a place to organize its shared work.
            </p>
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={isSubmitting} onClick={handleClose} type="button">
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>

        <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
          {submitError && <p className="auth-error" role="alert">{submitError}</p>}
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={nameId}>Workspace name</label>
            <input
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
              aria-invalid={!!errors.name}
              autoComplete="off"
              className="auth-input min-h-12 w-full rounded-xl border border-input bg-surface px-3.5 text-sm text-foreground"
              id={nameId}
              placeholder="For example, Product team"
              {...nameField}
              ref={(element) => {
                nameField.ref(element)
                titleRef.current = element
              }}
            />
            {errors.name && <p className="mt-1.5 text-xs text-destructive" id={`${nameId}-error`}>{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={descriptionId}>Description <span className="font-normal text-muted-foreground">(optional)</span></label>
            <textarea
              aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
              aria-invalid={!!errors.description}
              className="auth-input min-h-28 w-full resize-y rounded-xl border border-input bg-surface px-3.5 py-3 text-sm text-foreground"
              id={descriptionId}
              placeholder="What will your team work on together?"
              {...register('description')}
            />
            {errors.description && <p className="mt-1.5 text-xs text-destructive" id={`${descriptionId}-error`}>{errors.description.message}</p>}
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button className="dialog-secondary-button" disabled={isSubmitting} onClick={handleClose} type="button">Cancel</button>
            <button className="dialog-primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {isSubmitting ? 'Creating workspace…' : 'Create workspace'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
