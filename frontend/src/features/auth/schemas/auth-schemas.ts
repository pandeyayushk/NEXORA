import { z } from 'zod'

const emailSchema = z.string().trim().email('Enter a valid email address.')
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters.')

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
})

export const registrationSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Confirm your password.'),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegistrationValues = z.infer<typeof registrationSchema>
