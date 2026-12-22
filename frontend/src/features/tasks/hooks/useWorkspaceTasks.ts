import { useCallback, useEffect, useRef, useState } from 'react'
import { tasksApi } from '@/features/tasks/api/tasks-api'
import type { CreateTaskInput, Task, UpdateTaskInput } from '@/features/tasks/types/task'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'

type TaskSnapshot = {
  workspaceId: string | null
  tasks: Task[]
  loading: boolean
  loaded: boolean
  error: string | null
}

const emptySnapshot: TaskSnapshot = {
  workspaceId: null,
  tasks: [],
  loading: false,
  loaded: false,
  error: null,
}

export function useWorkspaceTasks(workspaceId: string | null) {
  const { refreshSession } = useAuth()
  const { refreshWorkspaces } = useWorkspace()
  const [snapshot, setSnapshot] = useState<TaskSnapshot>(emptySnapshot)
  const activeWorkspaceId = useRef<string | null>(null)
  const requests = useRef(new Map<string, Promise<Task[]>>())

  const getTasks = useCallback((requestedId: string) => {
    const activeRequest = requests.current.get(requestedId)
    if (activeRequest) return activeRequest
    const request = tasksApi.list(requestedId).then((response) => response.tasks)
    requests.current.set(requestedId, request)
    void request.finally(() => {
      if (requests.current.get(requestedId) === request) requests.current.delete(requestedId)
    }).catch(() => undefined)
    return request
  }, [])

  const refreshForWorkspace = useCallback(async (requestedId: string) => {
    if (activeWorkspaceId.current !== requestedId) return
    setSnapshot((current) => current.workspaceId === requestedId
      ? { ...current, loading: true, error: null }
      : { ...emptySnapshot, workspaceId: requestedId, loading: true },
    )
    try {
      const tasks = await getTasks(requestedId)
      if (activeWorkspaceId.current === requestedId) {
        setSnapshot({ workspaceId: requestedId, tasks, loading: false, loaded: true, error: null })
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) await refreshWorkspaces()
      if (activeWorkspaceId.current === requestedId) {
        setSnapshot((current) => current.workspaceId === requestedId
          ? {
              ...current,
              loading: false,
              error: error instanceof ApiError ? error.message : 'Tasks could not be loaded. Please try again.',
            }
          : current,
        )
      }
    }
  }, [getTasks, refreshSession, refreshWorkspaces])

  useEffect(() => {
    activeWorkspaceId.current = workspaceId
    if (workspaceId) void refreshForWorkspace(workspaceId)
  }, [refreshForWorkspace, workspaceId])

  const refresh = useCallback(async () => {
    if (workspaceId) await refreshForWorkspace(workspaceId)
  }, [refreshForWorkspace, workspaceId])

  const getTask = useCallback(async (taskId: string) => {
    if (!workspaceId) throw new Error('Select a workspace before opening a task.')
    const requestedId = workspaceId
    try {
      const response = await tasksApi.get(requestedId, taskId)
      return activeWorkspaceId.current === requestedId ? response.task : null
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) await refreshWorkspaces()
      throw error
    }
  }, [refreshSession, refreshWorkspaces, workspaceId])

  const runMutation = useCallback(async <T,>(requestedId: string, operation: () => Promise<T>) => {
    try {
      const result = await operation()
      if (activeWorkspaceId.current === requestedId) await refreshForWorkspace(requestedId)
      return result
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      else if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        await refreshWorkspaces()
        if (activeWorkspaceId.current === requestedId) await refreshForWorkspace(requestedId)
      }
      throw error
    }
  }, [refreshForWorkspace, refreshSession, refreshWorkspaces])

  const createTask = useCallback((input: CreateTaskInput) => {
    if (!workspaceId) throw new Error('Select a workspace before creating a task.')
    return runMutation(workspaceId, () => tasksApi.create(workspaceId, input))
  }, [runMutation, workspaceId])

  const updateTask = useCallback((taskId: string, input: UpdateTaskInput) => {
    if (!workspaceId) throw new Error('Select a workspace before updating a task.')
    return runMutation(workspaceId, () => tasksApi.update(workspaceId, taskId, input))
  }, [runMutation, workspaceId])

  const deleteTask = useCallback((taskId: string) => {
    if (!workspaceId) throw new Error('Select a workspace before deleting a task.')
    return runMutation(workspaceId, () => tasksApi.delete(workspaceId, taskId))
  }, [runMutation, workspaceId])

  const current = !!workspaceId && snapshot.workspaceId === workspaceId
  return {
    tasks: current ? snapshot.tasks : [],
    loading: !!workspaceId && (!current || snapshot.loading),
    loaded: current && snapshot.loaded,
    error: current ? snapshot.error : null,
    refresh,
    getTask,
    createTask,
    updateTask,
    deleteTask,
  }
}
