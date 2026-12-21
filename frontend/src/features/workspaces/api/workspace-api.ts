import { apiClient } from '@/lib/api-client'
import type {
  WorkspaceDeleteResponse,
  WorkspaceCreateResponse,
  WorkspaceListResponse,
  WorkspaceResponse,
} from '../types/workspace'

const workspacePath = (workspaceId: string) => `/api/workspaces/${encodeURIComponent(workspaceId)}`

export const workspaceApi = {
  list: () => apiClient.get<WorkspaceListResponse>('/api/workspaces'),
  get: (workspaceId: string) => apiClient.get<WorkspaceResponse>(workspacePath(workspaceId)),
  create: (input: { name: string; description?: string }) =>
    apiClient.post<WorkspaceCreateResponse>('/api/workspaces', input),
  update: (workspaceId: string, input: { name?: string; description?: string }) =>
    apiClient.patch<WorkspaceResponse>(workspacePath(workspaceId), input),
  delete: (workspaceId: string) =>
    apiClient.delete<WorkspaceDeleteResponse>(workspacePath(workspaceId)),
}
