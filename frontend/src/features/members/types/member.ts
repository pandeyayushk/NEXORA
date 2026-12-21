import type { WorkspaceRole } from '@/features/workspaces/types/workspace'

export type MemberUser = {
  id: string
  name: string
  email: string
}

export type WorkspaceMember = {
  /** Membership document ID used by role and removal endpoints. */
  id: string
  user: MemberUser | null
  role: WorkspaceRole
  createdAt: string
}

export type WorkspaceMemberListResponse = {
  success: true
  count: number
  members: WorkspaceMember[]
}

export type WorkspaceMemberResponse = {
  success: true
  message: string
  member: WorkspaceMember
}

export type WorkspaceMemberRemovalResponse = {
  success: true
  message: string
  memberId: string
}
