export const taskStatuses = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'] as const
export type TaskStatus = (typeof taskStatuses)[number]

export const taskPriorities = ['LOW', 'MEDIUM', 'HIGH'] as const
export type TaskPriority = (typeof taskPriorities)[number]

export type TaskUser = {
  _id: string
  name: string
  email: string
}

export type Task = {
  _id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  workspace: string
  assignee?: TaskUser | null
  createdBy: TaskUser
  dueDate?: string | null
  createdAt: string
  updatedAt: string
}

export type TaskListResponse = {
  success: true
  count: number
  tasks: Task[]
}

export type TaskResponse = {
  success: true
  message: string
  task: Task
}

export type TaskDeleteResponse = {
  success: true
  message: string
  taskId: string
}

export type CreateTaskInput = {
  title: string
  description?: string
  priority?: TaskPriority
  assignee?: string | null
  dueDate?: string | null
}

export type UpdateTaskInput = Partial<CreateTaskInput> & {
  status?: TaskStatus
}
