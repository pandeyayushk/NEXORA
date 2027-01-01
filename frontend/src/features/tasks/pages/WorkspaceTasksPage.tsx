import { useState } from 'react'
import { CalendarDays, Check, CircleAlert, ClipboardList, Plus, RefreshCw, UserRound } from 'lucide-react'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { Magnet } from '@/components/reactbits/Magnet'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'
import { useWorkspaceMembers } from '@/features/members/hooks/useWorkspaceMembers'
import { DeleteTaskDialog } from '@/features/tasks/components/DeleteTaskDialog'
import { TaskDialog } from '@/features/tasks/components/TaskDialog'
import { useWorkspaceTasks } from '@/features/tasks/hooks/useWorkspaceTasks'
import type { Task, TaskStatus } from '@/features/tasks/types/task'
import type { TaskFormValues } from '@/features/tasks/schemas/task-schemas'
import { ApiError } from '@/lib/api-client'

const columns: { status: TaskStatus; title: string }[] = [
  { status: 'TODO', title: 'To Do' },
  { status: 'IN_PROGRESS', title: 'In Progress' },
  { status: 'IN_REVIEW', title: 'In Review' },
  { status: 'COMPLETED', title: 'Completed' },
]

const priorityLabels = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High' }

function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? value : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function TaskCard({ task, canDelete, opening, onOpen, onDelete }: {
  task: Task
  canDelete: boolean
  opening: boolean
  onOpen: (task: Task) => void
  onDelete: (task: Task) => void
}) {
  return (
    <SpotlightCard as="article" className="task-card">
      <div className="flex items-start justify-between gap-3">
        <button className="min-w-0 text-left" onClick={() => onOpen(task)} type="button">
          <span className="block break-words text-sm font-semibold leading-5 text-foreground">{opening ? 'Opening...' : task.title}</span>
          <span className="sr-only">Open task details</span>
        </button>
        <button aria-label={`Edit ${task.title}`} className="task-card-action" onClick={() => onOpen(task)} type="button">Edit</button>
      </div>
      {task.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{task.description}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`task-priority priority-${task.priority.toLowerCase()}`}>{priorityLabels[task.priority]}</span>
        {task.dueDate && <span className="task-meta"><CalendarDays aria-hidden="true" className="size-3.5" />{dateLabel(task.dueDate)}</span>}
      </div>
      <div className="mt-4 flex min-w-0 items-center justify-between gap-2 border-t border-border pt-3">
        {task.assignee ? (
          <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden="true" className="task-avatar">{task.assignee.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>
            <span className="truncate">{task.assignee.name}</span>
          </span>
        ) : <span className="task-meta"><UserRound aria-hidden="true" className="size-3.5" />Unassigned</span>}
        {canDelete && <button aria-label={`Delete ${task.title}`} className="task-delete-link" onClick={() => onDelete(task)} type="button">Delete</button>}
      </div>
    </SpotlightCard>
  )
}

export function WorkspaceTasksPage() {
  const { user } = useAuth()
  const { selectedWorkspace } = useWorkspace()
  const workspaceId = selectedWorkspace?._id ?? null
  const { tasks, loading, loaded, error, refresh, getTask, createTask, updateTask, deleteTask } = useWorkspaceTasks(workspaceId)
  const { members } = useWorkspaceMembers(workspaceId)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [creating, setCreating] = useState(false)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [notice, setNotice] = useState('')
  const [openingTaskId, setOpeningTaskId] = useState<string | null>(null)
  const userId = user?.id ?? user?._id
  const isOwner = selectedWorkspace?.role === 'OWNER'

  const canDelete = (task: Task) => isOwner || task.createdBy._id === userId
  const openTask = async (task: Task) => {
    setNotice('')
    setOpeningTaskId(task._id)
    try {
      const detailedTask = await getTask(task._id)
      if (detailedTask) setEditingTask(detailedTask)
    } catch (requestError) {
      setNotice(requestError instanceof ApiError ? requestError.message : 'Task details could not be loaded. Please try again.')
    } finally {
      setOpeningTaskId(null)
    }
  }
  const handleSave = async (values: TaskFormValues) => {
    const input = {
      title: values.title.trim(),
      description: values.description?.trim() ?? '',
      priority: values.priority,
      assignee: values.assignee || null,
      dueDate: values.dueDate || null,
    }
    if (editingTask) await updateTask(editingTask._id, { ...input, status: values.status })
    else await createTask(input)
    setNotice('')
  }

  if (!selectedWorkspace) {
    return (
      <section className="workspace-empty-state">
        <span className="workspace-empty-icon"><ClipboardList aria-hidden="true" className="size-5" /></span>
        <h1 className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-foreground">Choose a workspace to view tasks</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Task boards belong to a workspace. Create or select one from the workspace switcher to get started.</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="workspace-tasks-heading">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="[&>header]:mb-0">
          <PageHeader headingId="workspace-tasks-heading" title="Workspace tasks" description={`Move shared work forward in ${selectedWorkspace.name}.`} />
        </div>
        <Magnet magnetStrength={6} padding={28} wrapperClassName="w-full sm:w-auto">
          <button className="dialog-primary-button w-full shrink-0 sm:w-auto" onClick={() => { setEditingTask(null); setCreating(true) }} type="button">
            <Plus aria-hidden="true" className="size-4" /> New task
          </button>
        </Magnet>
      </div>

      <SpotlightCard className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-surface-elevated text-primary"><ClipboardList aria-hidden="true" className="size-4" /></span>
          <div><p className="text-sm font-semibold text-foreground">{selectedWorkspace.name}</p><p className="text-xs text-muted-foreground">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} across all statuses</p></div>
        </div>
        <button className="task-refresh-button" disabled={loading} onClick={() => void refresh()} type="button"><RefreshCw aria-hidden="true" className="size-3.5" /> Refresh</button>
      </SpotlightCard>

      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-surface px-4 py-3" role="alert">
          <span className="flex items-center gap-2 text-sm text-destructive"><CircleAlert aria-hidden="true" className="size-4" />{error}</span>
          <button className="task-refresh-button" onClick={() => void refresh()} type="button">Try again</button>
        </div>
      )}

      {loading && !loaded ? (
        <div aria-label="Loading tasks" className="task-board" role="status">
          {columns.map((column) => <section className="task-column" key={column.status}><div className="task-column-heading"><span className="task-skeleton h-4 w-24" /><span className="task-skeleton size-6" /></div><div className="space-y-3"><span className="task-skeleton block h-36" /><span className="task-skeleton block h-28" /></div></section>)}
        </div>
      ) : tasks.length === 0 ? (
        <SpotlightCard as="section" className="workspace-empty-state">
          <span className="workspace-empty-icon"><Check aria-hidden="true" className="size-5" /></span>
          <h2 className="mt-5 text-xl font-semibold tracking-[-0.035em] text-foreground">A clear board, ready for work</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Create the first task for {selectedWorkspace.name}. Assign it to a workspace member or leave it unassigned.</p>
          <div className="mt-6">
            <Magnet magnetStrength={6} padding={28}>
              <button className="dialog-primary-button" onClick={() => { setEditingTask(null); setCreating(true) }} type="button"><Plus aria-hidden="true" className="size-4" /> Create first task</button>
            </Magnet>
          </div>
        </SpotlightCard>
      ) : (
        <div aria-label="Tasks grouped by status" className="task-board">
          {columns.map((column, index) => {
            const columnTasks = tasks.filter((task) => task.status === column.status)
            return (
              <AnimatedContent className="min-w-0" delayMs={index * 60} distance={14} key={column.status}>
                <section aria-labelledby={`column-${column.status}`} className="task-column">
                  <header className="task-column-heading">
                    <h2 className="text-sm font-semibold text-foreground" id={`column-${column.status}`}>{column.title}</h2>
                    <span aria-label={`${columnTasks.length} tasks`} className="task-column-count">{columnTasks.length}</span>
                  </header>
                  {columnTasks.length ? <div className="space-y-3">{columnTasks.map((task) => <TaskCard canDelete={canDelete(task)} key={task._id} opening={openingTaskId === task._id} onDelete={setDeletingTask} onOpen={(selected) => { void openTask(selected) }} task={task} />)}</div> : <p className="task-column-empty">No tasks here yet</p>}
                </section>
              </AnimatedContent>
            )
          })}
        </div>
      )}

      {notice && <p className="mt-4 text-sm text-success" role="status">{notice}</p>}
      <TaskDialog
        members={members}
        onClose={() => { setCreating(false); setEditingTask(null) }}
        onSave={handleSave}
        open={creating || !!editingTask}
        task={editingTask}
      />
      <DeleteTaskDialog onClose={() => setDeletingTask(null)} onDelete={async (id) => { await deleteTask(id); setNotice('Task deleted.') }} task={deletingTask} />
    </section>
  )
}
