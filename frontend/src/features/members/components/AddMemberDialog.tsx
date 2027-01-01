import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/lib/api-client'
import { addMemberSchema } from '@/features/members/schemas/member-schemas'
import type { AddMemberValues } from '@/features/members/schemas/member-schemas'
import type { WorkspaceMemberResponse } from '@/features/members/types/member'

type AddMemberDialogProps = {
  onAdd: (email: string) => Promise<WorkspaceMemberResponse>
  onClose: () => void
  open: boolean
  workspaceName: string
}

export function AddMemberDialog({ onAdd, onClose, open, workspaceName }: AddMemberDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const emailId = `${id}-email`
  const [submitError, setSubmitError] = useState('')
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<AddMemberValues>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: '' },
  })
  const emailField = register('email', { onChange: () => setSubmitError('') })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      window.requestAnimationFrame(() => emailRef.current?.focus())
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const close = () => {
    if (isSubmitting) return
    setSubmitError('')
    reset()
    onClose()
  }

  const onSubmit = async ({ email }: AddMemberValues) => {
    setSubmitError('')
    try {
      await onAdd(email)
      reset()
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.some((item) => item.field === 'email')) {
        setError('email', { message: error.fieldErrors.find((item) => item.field === 'email')?.message })
      }
      setSubmitError(error instanceof ApiError
        ? error.message
        : error instanceof Error ? error.message : 'Member could not be added. Please try again.')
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
            <p className="eyebrow">WORKSPACE COLLABORATION</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={`${id}-title`}>Add a member</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Add an existing NEXORA account to {workspaceName}. They will join as a member.
            </p>
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={isSubmitting} onClick={close} type="button">
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>
        <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
          {submitError && <p className="auth-error" role="alert">{submitError}</p>}
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={emailId}>Account email</label>
            <input
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              aria-invalid={!!errors.email}
              autoComplete="email"
              className="auth-input min-h-12 w-full rounded-xl border border-input bg-surface px-3.5 text-sm text-foreground"
              id={emailId}
              placeholder="name@example.com"
              type="email"
              {...emailField}
              ref={(element) => { emailField.ref(element); emailRef.current = element }}
            />
            {errors.email && <p className="mt-1.5 text-xs text-destructive" id={`${emailId}-error`}>{errors.email.message}</p>}
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Only an existing registered user can be added. No invitation email is sent.
          </p>
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button className="dialog-secondary-button" disabled={isSubmitting} onClick={close} type="button">Cancel</button>
            <button className="dialog-primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {isSubmitting ? 'Adding member…' : 'Add member'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
