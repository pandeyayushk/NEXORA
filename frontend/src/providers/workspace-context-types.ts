import type { Workspace } from '@/features/workspaces/types/workspace'

export type WorkspaceContextValue = {
  workspaces: Workspace[]
  selectedWorkspace: Workspace | null
  selectedWorkspaceId: string | null
  loading: boolean
  loaded: boolean
  error: string | null
  selectWorkspace: (workspaceId: string) => void
  refreshWorkspaces: () => Promise<void>
  createWorkspace: (input: { name: string; description?: string }) => Promise<Workspace>
  updateWorkspace: (workspaceId: string, input: { name?: string; description?: string }) => Promise<Workspace>
  deleteWorkspace: (workspaceId: string) => Promise<void>
}
