import { useCallback, useEffect, useRef, useState } from 'react'
import { tasksApi } from '@/features/tasks/api/tasks-api'
import type { MyTask, MyTasksFilters, UpdateTaskInput } from '@/features/tasks/types/task'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { useWorkspace } from '@/providers/useWorkspace'

type MyTasksSnapshot = {
  userId: string | null
  filterKey: string
  tasks: MyTask[]
  loading: boolean
  loaded: boolean
  error: string | null
}

const emptySnapshot: MyTasksSnapshot = {
  userId: null,
  filterKey: '',
  tasks: [],
  loading: false,
  loaded: false,
  error: null,
}

function messageFor(error: unknown) {
  return error instanceof ApiError ? error.message : 'Your tasks could not be loaded. Please try again.'
}

export function useMyTasks(filters: MyTasksFilters) {
  const { user, status, refreshSession } = useAuth()
  const { refreshWorkspaces } = useWorkspace()
  const userId = user?.id ?? user?._id ?? null
  const filterKey = [filters.status ?? '', filters.priority ?? '', filters.workspaceId ?? ''].join('|')
  const [snapshot, setSnapshot] = useState<MyTasksSnapshot>(emptySnapshot)
  const activeRequestKey = useRef<string | null>(null)
  const requests = useRef(new Map<string, Promise<MyTask[]>>())

  const fetchTasks = useCallback((requestKey: string, requestFilters: MyTasksFilters) => {
    const existing = requests.current.get(requestKey)
    if (existing) return existing
    const request = tasksApi.listMine(requestFilters).then((response) => response.tasks)
    requests.current.set(requestKey, request)
    void request.finally(() => {
      if (requests.current.get(requestKey) === request) requests.current.delete(requestKey)
    }).catch(() => undefined)
    return request
  }, [])

  const load = useCallback(async (requestUserId: string, requestFilters: MyTasksFilters, requestFilterKey: string) => {
    const requestKey = `${requestUserId}:${requestFilterKey}`
    if (activeRequestKey.current !== requestKey) return
    try {
      const tasks = await fetchTasks(requestKey, requestFilters)
      if (activeRequestKey.current === requestKey) {
        setSnapshot({ userId: requestUserId, filterKey: requestFilterKey, tasks, loading: false, loaded: true, error: null })
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      if (activeRequestKey.current === requestKey) {
        setSnapshot({
          userId: requestUserId,
          filterKey: requestFilterKey,
          tasks: [],
          loading: false,
          loaded: false,
          error: messageFor(error),
        })
      }
    }
  }, [fetchTasks, refreshSession])

  useEffect(() => {
    if (status !== 'authenticated' || !userId) {
      activeRequestKey.current = null
      return
    }
    const requestKey = `${userId}:${filterKey}`
    activeRequestKey.current = requestKey
    const requestFilters = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.workspaceId ? { workspaceId: filters.workspaceId } : {}),
    }
    void fetchTasks(requestKey, requestFilters).then((tasks) => {
      if (activeRequestKey.current === requestKey) {
        setSnapshot({ userId, filterKey, tasks, loading: false, loaded: true, error: null })
      }
    }).catch(async (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      if (activeRequestKey.current === requestKey) {
        setSnapshot({ userId, filterKey, tasks: [], loading: false, loaded: false, error: messageFor(error) })
      }
    })
  }, [fetchTasks, filterKey, filters.priority, filters.status, filters.workspaceId, refreshSession, status, userId])

  const current = status === 'authenticated' && !!userId &&
    snapshot.userId === userId && snapshot.filterKey === filterKey

  const refresh = useCallback(async () => {
    if (!userId || status !== 'authenticated') return
    const requestKey = `${userId}:${filterKey}`
    activeRequestKey.current = requestKey
    setSnapshot((current) => current.userId === userId && current.filterKey === filterKey
      ? { ...current, loading: true, error: null }
      : current,
    )
    await load(userId, {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.workspaceId ? { workspaceId: filters.workspaceId } : {}),
    }, filterKey)
  }, [filterKey, filters.priority, filters.status, filters.workspaceId, load, status, userId])

  const getTask = useCallback(async (workspaceId: string, taskId: string) => {
    const requestUserId = userId
    if (!requestUserId || status !== 'authenticated') throw new Error('Sign in to open this task.')
    try {
      const response = await tasksApi.get(workspaceId, taskId)
      return userId === requestUserId && status === 'authenticated' ? response.task : null
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      else if (error instanceof ApiError && error.status === 403) await refreshWorkspaces()
      throw error
    }
  }, [refreshSession, refreshWorkspaces, status, userId])

  const runMutation = useCallback(async <T,>(operation: () => Promise<T>) => {
    const requestUserId = userId
    if (!requestUserId || status !== 'authenticated') throw new Error('Sign in before changing a task.')
    try {
      const result = await operation()
      if (userId === requestUserId && status === 'authenticated') await refresh()
      return result
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await refreshSession()
      else if (error instanceof ApiError && error.status === 403) await refreshWorkspaces()
      throw error
    }
  }, [refresh, refreshSession, refreshWorkspaces, status, userId])

  const updateTask = useCallback((workspaceId: string, taskId: string, input: UpdateTaskInput) =>
    runMutation(() => tasksApi.update(workspaceId, taskId, input)), [runMutation])

  const deleteTask = useCallback((workspaceId: string, taskId: string) =>
    runMutation(() => tasksApi.delete(workspaceId, taskId)), [runMutation])

  return {
    tasks: current ? snapshot.tasks : [],
    loading: status === 'initializing' || (status === 'authenticated' && (!current || snapshot.loading)),
    loaded: current && snapshot.loaded,
    error: current ? snapshot.error : null,
    refresh,
    getTask,
    updateTask,
    deleteTask,
  }
}
