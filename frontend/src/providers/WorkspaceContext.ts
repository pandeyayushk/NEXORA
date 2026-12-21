import { createContext } from 'react'
import type { WorkspaceContextValue } from '@/providers/workspace-context-types'

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)
