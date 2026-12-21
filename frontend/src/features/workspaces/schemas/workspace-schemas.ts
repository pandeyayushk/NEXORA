import { z } from 'zod'

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1, 'Workspace name is required.'),
  description: z.string().trim(),
})

export const updateWorkspaceSchema = z.object({
  name: z.string().trim().min(1, 'Workspace name cannot be empty.'),
  description: z.string().trim(),
})

export type CreateWorkspaceValues = z.infer<typeof createWorkspaceSchema>
export type UpdateWorkspaceValues = z.infer<typeof updateWorkspaceSchema>
