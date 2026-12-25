import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { BlurText } from '@/components/reactbits/BlurText'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { AuthFormField } from '../components/AuthFormField'
import { AuthPageFrame } from '../components/AuthPageFrame'
import { registrationSchema } from '../schemas/auth-schemas'
import type { RegistrationValues } from '../schemas/auth-schemas'

export function RegisterPage() {
  const { register: createAccount } = useAuth()
  const navigate = useNavigate()
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [submitError, setSubmitError] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async ({ name, email, password }: RegistrationValues) => {
    setSubmitError('')
    try {
      await createAccount({ name, email, password })
      navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        for (const fieldError of error.fieldErrors) {
          if (fieldError.field === 'name' || fieldError.field === 'email' || fieldError.field === 'password') {
            setError(fieldError.field, { message: fieldError.message })
          }
        }
        setSubmitError(error.message)
      } else {
        setSubmitError('Registration could not be completed. Please try again.')
      }
    }
  }

  return (
    <AuthPageFrame>
      <div className="mb-7">
        <p className="eyebrow"><ShinyText text="A CLEARER WAY TO WORK" /></p>
        <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground">
          <BlurText delayMs={35} text="Create your account" />
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Set up your NEXORA account and bring your work into focus.</p>
      </div>
      <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
        {submitError && <p className="auth-error" role="alert">{submitError}</p>}
        <AuthFormField autoComplete="name" error={errors.name?.message} label="Name" {...register('name')} />
        <AuthFormField autoComplete="email" error={errors.email?.message} label="Email" type="email" {...register('email')} />
        <AuthFormField
          autoComplete="new-password"
          error={errors.password?.message}
          label="Password"
          type={visible.password ? 'text' : 'password'}
          trailingControl={(
            <button aria-label={visible.password ? 'Hide password' : 'Show password'} className="password-visibility" onClick={() => setVisible((v) => ({ ...v, password: !v.password }))} type="button">
              {visible.password ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          )}
          {...register('password')}
        />
        <AuthFormField
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          label="Confirm password"
          type={visible.confirm ? 'text' : 'password'}
          trailingControl={(
            <button aria-label={visible.confirm ? 'Hide confirmation password' : 'Show confirmation password'} className="password-visibility" onClick={() => setVisible((v) => ({ ...v, confirm: !v.confirm }))} type="button">
              {visible.confirm ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          )}
          {...register('confirmPassword')}
        />
        <Magnet magnetStrength={8} padding={20} wrapperClassName="w-full">
          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </Magnet>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link className="auth-text-link" to="/login">Sign in</Link>
      </p>
    </AuthPageFrame>
  )
}
