import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { ApiError } from '@/lib/api-client'
import type { WorkspaceMember } from '@/features/members/types/member'
import { taskSchema, type TaskFormValues } from '@/features/tasks/schemas/task-schemas'
import type { EditableTask, TaskStatus } from '@/features/tasks/types/task'

const labels: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  COMPLETED: 'Completed',
}

const allowedNext: Record<TaskStatus, TaskStatus[]> = {
  TODO: ['IN_PROGRESS'],
  IN_PROGRESS: ['IN_REVIEW'],
  IN_REVIEW: ['IN_PROGRESS', 'COMPLETED'],
  COMPLETED: [],
}

type TaskDialogProps = {
  open: boolean
  task: EditableTask | null
  members: WorkspaceMember[]
  onClose: () => void
  onSave: (values: TaskFormValues) => Promise<void>
}

export function TaskDialog({ open, task, members, onClose, onSave }: TaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const [submitError, setSubmitError] = useState('')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: '', description: '', priority: 'MEDIUM', assignee: '', dueDate: '', status: 'TODO' },
  })

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        assignee: task.assignee?._id ?? '',
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
        status: task.status,
      })
    } else {
      reset({ title: '', description: '', priority: 'MEDIUM', assignee: '', dueDate: '', status: 'TODO' })
    }
  }, [reset, task, open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      window.requestAnimationFrame(() => titleRef.current?.focus())
    } else if (!open && dialog.open) dialog.close()
  }, [open])

  const close = () => {
    if (!isSubmitting) {
      setSubmitError('')
      onClose()
    }
  }

  const submit = async (values: TaskFormValues) => {
    setSubmitError('')
    try {
      await onSave(values)
      onClose()
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : 'Task could not be saved. Please try again.')
    }
  }

  const fieldClass = 'auth-input min-h-11 w-full rounded-xl border border-input bg-surface px-3.5 text-sm text-foreground'
  const titleField = register('title')
  return (
    <dialog
      aria-labelledby={`${id}-title`}
      className="workspace-dialog task-dialog"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => { if (event.target === dialogRef.current) close() }}
      ref={dialogRef}
    >
      <div className="workspace-dialog-content">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">TASK DETAILS</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground" id={`${id}-title`}>
              {task ? 'Edit task' : 'Create a task'}
            </h2>
            {task && <p className="mt-1 text-xs text-muted-foreground">Created by {task.createdBy.name} ({task.createdBy.email})</p>}
          </div>
          <button aria-label="Close dialog" className="dialog-close" disabled={isSubmitting} onClick={close} type="button">
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>
        <form className="space-y-4" noValidate onSubmit={handleSubmit(submit)}>
          {submitError && <p className="auth-error" role="alert">{submitError}</p>}
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-title-input`}>Title</label>
            <input
              aria-describedby={errors.title ? `${id}-title-error` : undefined}
              aria-invalid={!!errors.title}
              className={fieldClass}
              id={`${id}-title-input`}
              placeholder="What needs to get done?"
              {...titleField}
              ref={(element) => { titleField.ref(element); titleRef.current = element }}
            />
            {errors.title && <p className="mt-1 text-xs text-destructive" id={`${id}-title-error`}>{errors.title.message}</p>}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-description`}>Description <span className="font-normal text-muted-foreground">(optional)</span></label>
            <textarea className={`${fieldClass} min-h-24 py-2.5`} id={`${id}-description`} {...register('description')} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-priority`}>Priority</label>
              <select className={fieldClass} id={`${id}-priority`} {...register('priority')}>
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-assignee`}>Assignee</label>
              <select className={fieldClass} id={`${id}-assignee`} {...register('assignee')}>
                <option value="">Unassigned</option>
                {members.map((member) => member.user && <option key={member.user.id} value={member.user.id}>{member.user.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-due-date`}>Due date <span className="font-normal text-muted-foreground">(optional)</span></label>
              <input className={fieldClass} id={`${id}-due-date`} type="date" {...register('dueDate')} />
            </div>
            {task && (
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={`${id}-status`}>Status</label>
                <select className={fieldClass} id={`${id}-status`} {...register('status')}>
                  {[task.status, ...allowedNext[task.status]].map((status) => <option key={status} value={status}>{labels[status]}</option>)}
                </select>
                {task.status === 'COMPLETED' && <p className="mt-1 text-xs text-muted-foreground">Completed tasks cannot move to another status.</p>}
              </div>
            )}
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button className="dialog-secondary-button" disabled={isSubmitting} onClick={close} type="button">Cancel</button>
            <button className="dialog-primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
              {isSubmitting ? 'Saving...' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
