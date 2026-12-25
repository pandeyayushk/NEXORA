import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BlurText } from '@/components/reactbits/BlurText'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { ApiError } from '@/lib/api-client'
import { useAuth } from '@/providers/useAuth'
import { AuthFormField } from '../components/AuthFormField'
import { AuthPageFrame } from '../components/AuthPageFrame'
import { loginSchema } from '../schemas/auth-schemas'
import type { LoginValues } from '../schemas/auth-schemas'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice
  const [visible, setVisible] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginValues) => {
    setSubmitError('')
    try {
      await login(values)
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      navigate(from?.startsWith('/') && !from.startsWith('//') ? from : '/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        for (const fieldError of error.fieldErrors) {
          if (fieldError.field === 'email' || fieldError.field === 'password') {
            setError(fieldError.field, { message: fieldError.message })
          }
        }
        setSubmitError(error.message)
      } else {
        setSubmitError('Login could not be completed. Please try again.')
      }
    }
  }

  return (
    <AuthPageFrame>
      <div className="mb-8">
        <p className="eyebrow"><ShinyText text="YOUR WORK, IN FOCUS" /></p>
        <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground">
          <BlurText delayMs={35} text="Welcome back" />
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to continue to your NEXORA workspace.</p>
      </div>
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        {submitError && <p className="auth-error" role="alert">{submitError}</p>}
        <AuthFormField autoComplete="email" error={errors.email?.message} label="Email" type="email" {...register('email')} />
        <AuthFormField
          autoComplete="current-password"
          error={errors.password?.message}
          label="Password"
          type={visible ? 'text' : 'password'}
          trailingControl={(
            <button
              aria-label={visible ? 'Hide password' : 'Show password'}
              className="password-visibility"
              onClick={() => setVisible((current) => !current)}
              type="button"
            >
              {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </button>
          )}
          {...register('password')}
        />
        <Magnet magnetStrength={8} padding={20} wrapperClassName="w-full">
          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </Magnet>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to NEXORA? <Link className="auth-text-link" to="/register">Create an account</Link>
      </p>
    </AuthPageFrame>
  )
}
