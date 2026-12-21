import { useCallback, useEffect, useRef, useState } from 'react'
import { membersApi } from '@/features/members/api/members-api'
import type { WorkspaceMember } from '@/features/members/types/member'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'

type MemberSnapshot = {
  workspaceId: string | null
  members: WorkspaceMember[]
  loading: boolean
  loaded: boolean
  error: string | null
}

const emptySnapshot: MemberSnapshot = {
  workspaceId: null,
  members: [],
  loading: false,
  loaded: false,
  error: null,
}

export function useWorkspaceMembers(workspaceId: string | null) {
  const { refreshSession } = useAuth()
  const { refreshWorkspaces } = useWorkspace()
  const [snapshot, setSnapshot] = useState<MemberSnapshot>(emptySnapshot)
  const activeWorkspaceId = useRef<string | null>(null)
  const requests = useRef(new Map<string, Promise<WorkspaceMember[]>>())

  const getMembers = useCallback((requestedWorkspaceId: string) => {
    const activeRequest = requests.current.get(requestedWorkspaceId)
    if (activeRequest) return activeRequest
    const request = membersApi.list(requestedWorkspaceId).then((response) => response.members)
    requests.current.set(requestedWorkspaceId, request)
    void request.finally(() => {
      if (requests.current.get(requestedWorkspaceId) === request) {
        requests.current.delete(requestedWorkspaceId)
      }
    }).catch(() => undefined)
    return request
  }, [])

  const refreshForWorkspace = useCallback(async (requestedWorkspaceId: string) => {
    if (activeWorkspaceId.current !== requestedWorkspaceId) return
    setSnapshot((current) => current.workspaceId === requestedWorkspaceId
      ? { ...current, loading: true, error: null }
      : { ...emptySnapshot, workspaceId: requestedWorkspaceId, loading: true },
    )
    try {
      const members = await getMembers(requestedWorkspaceId)
      if (activeWorkspaceId.current !== requestedWorkspaceId) return
      setSnapshot({ workspaceId: requestedWorkspaceId, members, loading: false, loaded: true, error: null })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refreshSession()
      } else if (error instanceof ApiError && (
        error.status === 403 || (error.status === 404 && error.message !== 'User not found')
      )) {
        await refreshWorkspaces()
      }
      if (activeWorkspaceId.current === requestedWorkspaceId) {
        setSnapshot((current) => current.workspaceId === requestedWorkspaceId
          ? {
              ...current,
              loading: false,
              error: error instanceof ApiError ? error.message : 'Members could not be loaded. Please try again.',
            }
          : current,
        )
      }
    }
  }, [getMembers, refreshSession, refreshWorkspaces])

  const refresh = useCallback(async () => {
    if (workspaceId) await refreshForWorkspace(workspaceId)
  }, [refreshForWorkspace, workspaceId])

  useEffect(() => {
    activeWorkspaceId.current = workspaceId
    if (workspaceId) void refreshForWorkspace(workspaceId)
  }, [refreshForWorkspace, workspaceId])

  const runMutation = useCallback(async <T,>(requestWorkspaceId: string, operation: () => Promise<T>) => {
    try {
      const result = await operation()
      if (activeWorkspaceId.current === requestWorkspaceId) {
        await refreshForWorkspace(requestWorkspaceId)
      }
      return result
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refreshSession()
      } else if (error instanceof ApiError && (
        error.status === 403 || (error.status === 404 && error.message !== 'User not found')
      )) {
        await refreshWorkspaces()
        if (activeWorkspaceId.current === requestWorkspaceId) await refreshForWorkspace(requestWorkspaceId)
      }
      throw error
    }
  }, [refreshForWorkspace, refreshSession, refreshWorkspaces])

  const addMember = useCallback((email: string) => {
    if (!workspaceId) throw new Error('Select a workspace before adding a member.')
    return runMutation(workspaceId, () => membersApi.add(workspaceId, email))
  }, [runMutation, workspaceId])

  const updateMemberRole = useCallback((memberId: string, role: 'OWNER' | 'MEMBER') => {
    if (!workspaceId) throw new Error('Select a workspace before changing a member role.')
    return runMutation(workspaceId, () => membersApi.updateRole(workspaceId, memberId, role))
  }, [runMutation, workspaceId])

  const removeMember = useCallback((memberId: string) => {
    if (!workspaceId) throw new Error('Select a workspace before removing a member.')
    return runMutation(workspaceId, () => membersApi.remove(workspaceId, memberId))
  }, [runMutation, workspaceId])

  const isCurrentWorkspace = !!workspaceId && snapshot.workspaceId === workspaceId
  return {
    members: isCurrentWorkspace ? snapshot.members : [],
    loading: !!workspaceId && (!isCurrentWorkspace || snapshot.loading),
    loaded: isCurrentWorkspace && snapshot.loaded,
    error: isCurrentWorkspace ? snapshot.error : null,
    refresh,
    addMember,
    updateMemberRole,
    removeMember,
  }
}
