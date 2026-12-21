import { z } from 'zod'

export const addMemberSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
})

export type AddMemberValues = z.infer<typeof addMemberSchema>
