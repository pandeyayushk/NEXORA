import { z } from 'zod'
import { taskPriorities, taskStatuses } from '@/features/tasks/types/task'

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Enter a task title.'),
  description: z.string().optional(),
  priority: z.enum(taskPriorities),
  assignee: z.string(),
  dueDate: z.string(),
  status: z.enum(taskStatuses),
})

export type TaskFormValues = z.infer<typeof taskSchema>
