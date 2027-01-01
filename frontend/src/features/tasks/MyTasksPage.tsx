import { useState } from 'react'
import { CalendarDays, CircleAlert, FolderKanban, ListTodo, RefreshCw, UserRound } from 'lucide-react'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { membersApi } from '@/features/members/api/members-api'
import type { WorkspaceMember } from '@/features/members/types/member'
import { DeleteTaskDialog } from '@/features/tasks/components/DeleteTaskDialog'
import { TaskDialog } from '@/features/tasks/components/TaskDialog'
import { useMyTasks } from '@/features/tasks/hooks/useMyTasks'
import type { TaskPriority, TaskStatus, MyTask } from '@/features/tasks/types/task'
import type { TaskFormValues } from '@/features/tasks/schemas/task-schemas'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'

type StatusFilter = TaskStatus | ''
type PriorityFilter = TaskPriority | ''

const statusLabels: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  COMPLETED: 'Completed',
}

const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
}

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
      }).format(date)
}

function MyTaskCard({ task, canDelete, opening, onOpen, onDelete }: {
  task: MyTask
  canDelete: boolean
  opening: boolean
  onOpen: (task: MyTask) => void
  onDelete: (task: MyTask) => void
}) {
  return (
    <SpotlightCard as="article" className="my-task-card">
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <button className="text-left" onClick={() => onOpen(task)} type="button">
            <span className="block break-words text-base font-semibold tracking-[-0.02em] text-foreground">
              {opening ? 'Opening...' : task.title}
            </span>
            <span className="sr-only">Open task details</span>
          </button>
          {task.description && <p className="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-6 text-muted-foreground">{task.description}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="my-task-workspace"><FolderKanban aria-hidden="true" className="size-3.5" />{task.workspace.name}</span>
            {task.dueDate && <span className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden="true" className="size-3.5" />Due {dateLabel(task.dueDate)}</span>}
            <span className="inline-flex items-center gap-1.5"><UserRound aria-hidden="true" className="size-3.5" />Assigned to you</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className={`task-priority priority-${task.priority.toLowerCase()}`}>{priorityLabels[task.priority]}</span>
          <span className="my-task-status">{statusLabels[task.status]}</span>
          <button aria-label={`Edit ${task.title}`} className="task-card-action ml-1" onClick={() => onOpen(task)} type="button">Open</button>
          {canDelete && <button aria-label={`Delete ${task.title}`} className="task-delete-link ml-1" onClick={() => onDelete(task)} type="button">Delete</button>}
        </div>
      </div>
    </SpotlightCard>
  )
}

export function MyTasksPage() {
  const { user } = useAuth()
  const { workspaces, loading: workspacesLoading } = useWorkspace()
  const [status, setStatus] = useState<StatusFilter>('')
  const [priority, setPriority] = useState<PriorityFilter>('')
  const [workspaceId, setWorkspaceId] = useState('')
  const filters = {
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    ...(workspaceId ? { workspaceId } : {}),
  }
  const { tasks, loading, loaded, error, refresh, getTask, updateTask, deleteTask } = useMyTasks(filters)
  const [editingTask, setEditingTask] = useState<MyTask | null>(null)
  const [editingMembers, setEditingMembers] = useState<WorkspaceMember[]>([])
  const [deletingTask, setDeletingTask] = useState<MyTask | null>(null)
  const [openingTaskId, setOpeningTaskId] = useState<string | null>(null)
  const [detailError, setDetailError] = useState('')
  const userId = user?.id ?? user?._id
  const fieldClass = 'auth-input min-h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground'
  const hasFilters = !!(status || priority || workspaceId)

  const canDelete = (task: MyTask) =>
    task.createdBy._id === userId || workspaces.find((workspace) => workspace._id === task.workspace._id)?.role === 'OWNER'

  const openTask = async (task: MyTask) => {
    setDetailError('')
    setOpeningTaskId(task._id)
    try {
      const [details, memberResponse] = await Promise.all([
        getTask(task.workspace._id, task._id),
        membersApi.list(task.workspace._id),
      ])
      if (!details) return
      setEditingMembers(memberResponse.members)
      setEditingTask({ ...details, workspace: task.workspace })
    } catch (requestError) {
      setDetailError(requestError instanceof ApiError ? requestError.message : 'Task details could not be loaded. Please try again.')
    } finally {
      setOpeningTaskId(null)
    }
  }

  const saveTask = async (values: TaskFormValues) => {
    if (!editingTask) return
    await updateTask(editingTask.workspace._id, editingTask._id, {
      title: values.title.trim(),
      description: values.description?.trim() ?? '',
      priority: values.priority,
      status: values.status,
      assignee: values.assignee || null,
      dueDate: values.dueDate || null,
    })
  }

  const clearFilters = () => {
    setStatus('')
    setPriority('')
    setWorkspaceId('')
  }

  return (
    <section aria-labelledby="tasks-heading">
      <PageHeader
        headingId="tasks-heading"
        title="My Tasks"
        description="A focused view of the work assigned to you across your workspaces."
      />

      <SpotlightCard aria-label="Filter assigned tasks" as="section" className="my-task-filters">
        <div>
          <label className="my-task-filter-label" htmlFor="my-task-status">Status</label>
          <select className={fieldClass} id="my-task-status" onChange={(event) => setStatus(event.target.value as StatusFilter)} value={status}>
            <option value="">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="my-task-filter-label" htmlFor="my-task-priority">Priority</label>
          <select className={fieldClass} id="my-task-priority" onChange={(event) => setPriority(event.target.value as PriorityFilter)} value={priority}>
            <option value="">All priorities</option>
            {Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="my-task-filter-label" htmlFor="my-task-workspace">Workspace</label>
          <select className={fieldClass} disabled={workspacesLoading} id="my-task-workspace" onChange={(event) => setWorkspaceId(event.target.value)} value={workspaceId}>
            <option value="">All workspaces</option>
            {workspaces.map((workspace) => <option key={workspace._id} value={workspace._id}>{workspace.name}</option>)}
          </select>
        </div>
      </SpotlightCard>

      <div className="my-task-summary">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {loading && !loaded ? 'Loading assigned tasks...' : `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}${hasFilters ? ' match your filters' : ' assigned to you'}`}
        </p>
        <button aria-label="Refresh assigned tasks" className="task-refresh-button" disabled={loading} onClick={() => void refresh()} type="button">
          <RefreshCw aria-hidden="true" className="size-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-surface px-4 py-3" role="alert">
          <span className="flex items-center gap-2 text-sm text-destructive"><CircleAlert aria-hidden="true" className="size-4" />{error}</span>
          <button className="task-refresh-button" onClick={() => void refresh()} type="button">Try again</button>
        </div>
      )}
      {detailError && <p className="mb-4 auth-error" role="alert">{detailError}</p>}

      {loading && !loaded ? (
        <div aria-label="Loading assigned tasks" className="space-y-3" role="status">
          {[0, 1, 2].map((item) => <div className="task-skeleton h-28" key={item} />)}
        </div>
      ) : tasks.length ? (
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <AnimatedContent delayMs={Math.min(index, 6) * 45} distance={12} key={task._id}>
              <MyTaskCard canDelete={canDelete(task)} opening={openingTaskId === task._id} onDelete={setDeletingTask} onOpen={(selected) => { void openTask(selected) }} task={task} />
            </AnimatedContent>
          ))}
        </div>
      ) : (
        <SpotlightCard as="section" className="workspace-empty-state">
          <span className="workspace-empty-icon"><ListTodo aria-hidden="true" className="size-5" /></span>
          <h2 className="mt-5 text-xl font-semibold tracking-[-0.035em] text-foreground">
            {error ? 'Tasks are unavailable right now' : hasFilters ? 'No tasks match these filters' : 'No tasks assigned to you yet'}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {error
              ? 'Check your connection and try loading your assigned tasks again.'
              : hasFilters
                ? 'Try a different status, priority, or workspace filter.'
                : 'Tasks assigned to you in workspaces you belong to will appear here.'}
          </p>
          {hasFilters && <button className="dialog-secondary-button mt-5" onClick={clearFilters} type="button">Clear filters</button>}
        </SpotlightCard>
      )}

      <TaskDialog
        members={editingMembers}
        onClose={() => setEditingTask(null)}
        onSave={saveTask}
        open={!!editingTask}
        task={editingTask}
      />
      <DeleteTaskDialog
        onClose={() => setDeletingTask(null)}
        onDelete={async (taskId) => {
          if (!deletingTask) return
          await deleteTask(deletingTask.workspace._id, taskId)
          setDeletingTask(null)
        }}
        task={deletingTask}
      />
    </section>
  )
}
