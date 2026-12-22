import { apiClient } from '@/lib/api-client'
import type {
  CreateTaskInput,
  MyTasksFilters,
  MyTasksResponse,
  TaskDeleteResponse,
  TaskListResponse,
  TaskResponse,
  UpdateTaskInput,
} from '../types/task'

const tasksPath = (workspaceId: string) =>
  `/api/workspaces/${encodeURIComponent(workspaceId)}/tasks`

export const tasksApi = {
  listMine: (filters: MyTasksFilters = {}) => {
    const query = new URLSearchParams()
    if (filters.status) query.set('status', filters.status)
    if (filters.priority) query.set('priority', filters.priority)
    if (filters.workspaceId) query.set('workspaceId', filters.workspaceId)
    const suffix = query.size ? `?${query.toString()}` : ''
    return apiClient.get<MyTasksResponse>(`/api/tasks/me${suffix}`)
  },
  list: (workspaceId: string) => apiClient.get<TaskListResponse>(tasksPath(workspaceId)),
  get: (workspaceId: string, taskId: string) =>
    apiClient.get<TaskResponse>(`${tasksPath(workspaceId)}/${encodeURIComponent(taskId)}`),
  create: (workspaceId: string, input: CreateTaskInput) =>
    apiClient.post<TaskResponse>(tasksPath(workspaceId), input),
  update: (workspaceId: string, taskId: string, input: UpdateTaskInput) =>
    apiClient.patch<TaskResponse>(`${tasksPath(workspaceId)}/${encodeURIComponent(taskId)}`, input),
  delete: (workspaceId: string, taskId: string) =>
    apiClient.delete<TaskDeleteResponse>(`${tasksPath(workspaceId)}/${encodeURIComponent(taskId)}`),
}
