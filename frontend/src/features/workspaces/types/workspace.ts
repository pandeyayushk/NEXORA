export type WorkspaceRole = 'OWNER' | 'MEMBER'

export type WorkspaceRecord = {
  _id: string
  name: string
  description?: string
  owner: string
  createdAt: string
  updatedAt: string
}

export type Workspace = WorkspaceRecord & {
  role: WorkspaceRole
}

export type WorkspaceListResponse = {
  success: true
  count: number
  workspaces: Workspace[]
}

export type WorkspaceResponse = {
  success: true
  message?: string
  workspace: Workspace
}

export type WorkspaceCreateResponse = {
  success: true
  message: string
  workspace: WorkspaceRecord
}

export type WorkspaceDeleteResponse = {
  success: true
  message: string
}
