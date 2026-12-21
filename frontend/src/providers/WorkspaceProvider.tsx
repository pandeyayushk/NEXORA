import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { workspaceApi } from '@/features/workspaces/api/workspace-api'
import type { Workspace } from '@/features/workspaces/types/workspace'
import { ApiError } from '@/lib/api-client'
import { useAuth } from './useAuth'
import { WorkspaceContext } from './WorkspaceContext'

const SELECTED_WORKSPACE_KEY = 'nexora-selected-workspace-id'

type WorkspaceSnapshot = {
  userId: string | null
  workspaces: Workspace[]
  selectedId: string | null
  loading: boolean
  loaded: boolean
  error: string | null
}

const emptySnapshot: WorkspaceSnapshot = {
  userId: null,
  workspaces: [],
  selectedId: null,
  loading: false,
  loaded: false,
  error: null,
}

function readSelectedWorkspaceId() {
  try {
    return window.localStorage.getItem(SELECTED_WORKSPACE_KEY)
  } catch {
    return null
  }
}

function persistSelectedWorkspaceId(workspaceId: string | null) {
  try {
    if (workspaceId) window.localStorage.setItem(SELECTED_WORKSPACE_KEY, workspaceId)
    else window.localStorage.removeItem(SELECTED_WORKSPACE_KEY)
  } catch {
    // Selection still works in memory when browser storage is unavailable.
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  return 'Workspaces could not be loaded. Please try again.'
}

export function WorkspaceProvider({ children }: PropsWithChildren) {
  const { status: authStatus, user, refreshSession } = useAuth()
  const userId = user?._id ?? user?.id ?? null
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(emptySnapshot)
  const currentUserId = useRef<string | null>(null)
  const selectedIdRef = useRef<string | null>(null)
  const listRequest = useRef<{ userId: string; promise: Promise<Workspace[]> } | null>(null)

  const loadList = useCallback((forUserId: string) => {
    if (listRequest.current?.userId === forUserId) return listRequest.current.promise

    const promise = workspaceApi.list().then((response) => response.workspaces)
    listRequest.current = { userId: forUserId, promise }
    void promise.finally(() => {
      if (listRequest.current?.promise === promise) listRequest.current = null
    }).catch(() => undefined)
    return promise
  }, [])

  const setSelection = useCallback((workspaceId: string | null) => {
    selectedIdRef.current = workspaceId
    persistSelectedWorkspaceId(workspaceId)
    const forUserId = currentUserId.current
    if (forUserId) {
      setSnapshot((current) => current.userId === forUserId
        ? { ...current, selectedId: workspaceId }
        : current,
      )
    }
  }, [])

  const refreshForUser = useCallback(async (forUserId: string, preferredId?: string) => {
    setSnapshot((current) => current.userId === forUserId
      ? { ...current, loading: true, error: null }
      : { ...emptySnapshot, userId: forUserId, loading: true },
    )
    try {
      const nextWorkspaces = await loadList(forUserId)
      if (currentUserId.current !== forUserId) return

      const requested = preferredId ?? selectedIdRef.current ?? readSelectedWorkspaceId()
      const nextSelected = nextWorkspaces.find((workspace) => workspace._id === requested)
        ?? nextWorkspaces[0]
        ?? null
      selectedIdRef.current = nextSelected?._id ?? null
      persistSelectedWorkspaceId(selectedIdRef.current)
      setSnapshot({
        userId: forUserId,
        workspaces: nextWorkspaces,
        selectedId: selectedIdRef.current,
        loading: false,
        loaded: true,
        error: null,
      })
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        await refreshSession()
      }
      if (currentUserId.current === forUserId) {
        setSnapshot((current) => current.userId === forUserId
          ? { ...current, loading: false, error: getErrorMessage(requestError) }
          : current,
        )
      }
    }
  }, [loadList, refreshSession])

  const refreshWorkspaces = useCallback(async () => {
    if (currentUserId.current) await refreshForUser(currentUserId.current)
  }, [refreshForUser])

  useEffect(() => {
    if (authStatus === 'initializing') return

    if (authStatus !== 'authenticated' || !userId) {
      currentUserId.current = null
      selectedIdRef.current = null
      persistSelectedWorkspaceId(null)
      return
    }

    const changedUser = currentUserId.current !== userId
    currentUserId.current = userId
    if (changedUser) selectedIdRef.current = null
    void refreshForUser(userId)
  }, [authStatus, refreshForUser, userId])

  const selectWorkspace = useCallback((workspaceId: string) => {
    if (snapshot.workspaces.some((workspace) => workspace._id === workspaceId)) {
      setSelection(workspaceId)
    }
  }, [setSelection, snapshot.workspaces])

  const createWorkspace = useCallback(async (input: { name: string; description?: string }) => {
    const creatingUserId = currentUserId.current
    if (!creatingUserId) throw new Error('Sign in before creating a workspace.')
    let response
    try {
      response = await workspaceApi.create(input)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      throw error
    }
    if (currentUserId.current !== creatingUserId) {
      throw new Error('The signed-in account changed while the workspace was being created.')
    }

    const created: Workspace = { ...response.workspace, role: 'OWNER' }
    setSnapshot((current) => current.userId === creatingUserId
      ? {
          ...current,
          workspaces: [created, ...current.workspaces.filter((item) => item._id !== created._id)],
          selectedId: created._id,
          loaded: true,
          error: null,
        }
      : current,
    )
    setSelection(created._id)
    void refreshForUser(creatingUserId, created._id)
    return created
  }, [refreshForUser, refreshSession, setSelection])

  const updateWorkspace = useCallback(async (
    workspaceId: string,
    input: { name?: string; description?: string },
  ) => {
    const updatingUserId = currentUserId.current
    let response
    try {
      response = await workspaceApi.update(workspaceId, input)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refreshSession()
      } else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        await refreshWorkspaces()
      }
      throw error
    }
    if (currentUserId.current === updatingUserId && updatingUserId) {
      setSnapshot((current) => current.userId === updatingUserId
        ? {
            ...current,
            workspaces: current.workspaces.map((workspace) =>
              workspace._id === workspaceId ? response.workspace : workspace,
            ),
          }
        : current,
      )
    }
    return response.workspace
  }, [refreshSession, refreshWorkspaces])

  const deleteWorkspace = useCallback(async (workspaceId: string) => {
    try {
      await workspaceApi.delete(workspaceId)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refreshSession()
      } else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        await refreshWorkspaces()
      }
      throw error
    }
    if (currentUserId.current) await refreshForUser(currentUserId.current)
  }, [refreshForUser, refreshSession, refreshWorkspaces])

  const isCurrentUser = authStatus === 'authenticated' &&
    snapshot.userId === userId && currentUserId.current === userId && !snapshot.loading
  const workspaces = useMemo(
    () => isCurrentUser ? snapshot.workspaces : [],
    [isCurrentUser, snapshot.workspaces],
  )
  const selectedWorkspaceId = isCurrentUser ? snapshot.selectedId : null
  const selectedWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace._id === selectedWorkspaceId) ?? null,
    [selectedWorkspaceId, workspaces],
  )
  const value = useMemo(() => ({
    workspaces,
    selectedWorkspace,
    selectedWorkspaceId,
    loading: authStatus === 'authenticated' && (!isCurrentUser || snapshot.loading),
    loaded: isCurrentUser && snapshot.loaded,
    error: isCurrentUser ? snapshot.error : null,
    selectWorkspace,
    refreshWorkspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
  }), [
    workspaces, selectedWorkspace, selectedWorkspaceId, authStatus, isCurrentUser,
    snapshot.loading, snapshot.loaded, snapshot.error, selectWorkspace,
    refreshWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace,
  ])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
