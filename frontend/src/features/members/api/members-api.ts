import { apiClient } from '@/lib/api-client'
import type {
  WorkspaceMemberListResponse,
  WorkspaceMemberRemovalResponse,
  WorkspaceMemberResponse,
} from '../types/member'

const membersPath = (workspaceId: string) =>
  `/api/workspaces/${encodeURIComponent(workspaceId)}/members`

export const membersApi = {
  list: (workspaceId: string) =>
    apiClient.get<WorkspaceMemberListResponse>(membersPath(workspaceId)),
  add: (workspaceId: string, email: string) =>
    apiClient.post<WorkspaceMemberResponse>(membersPath(workspaceId), { email }),
  updateRole: (workspaceId: string, memberId: string, role: 'OWNER' | 'MEMBER') =>
    apiClient.patch<WorkspaceMemberResponse>(
      `${membersPath(workspaceId)}/${encodeURIComponent(memberId)}`,
      { role },
    ),
  remove: (workspaceId: string, memberId: string) =>
    apiClient.delete<WorkspaceMemberRemovalResponse>(
      `${membersPath(workspaceId)}/${encodeURIComponent(memberId)}`,
    ),
}
