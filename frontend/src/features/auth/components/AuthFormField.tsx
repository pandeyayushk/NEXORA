import type { InputHTMLAttributes } from 'react'

type AuthFormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  trailingControl?: React.ReactNode
}

export function AuthFormField({ label, error, id, trailingControl, ...inputProps }: AuthFormFieldProps) {
  const fieldId = id ?? inputProps.name
  const errorId = `${fieldId}-error`

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={fieldId}>
        {label}
      </label>
      <div className="relative">
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={!!error}
          className="auth-input min-h-12 w-full rounded-lg border border-input bg-surface px-3.5 text-sm text-foreground placeholder:text-muted-foreground"
          id={fieldId}
          {...inputProps}
        />
        {trailingControl}
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive" id={errorId}>{error}</p>}
    </div>
  )
}
