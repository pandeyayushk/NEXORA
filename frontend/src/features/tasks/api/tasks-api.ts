import { apiClient } from '@/lib/api-client'
import type { TaskDeleteResponse, TaskListResponse, TaskResponse, CreateTaskInput, UpdateTaskInput } from '../types/task'

const tasksPath = (workspaceId: string) =>
  `/api/workspaces/${encodeURIComponent(workspaceId)}/tasks`

export const tasksApi = {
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
