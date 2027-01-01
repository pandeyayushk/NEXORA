import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

export function AuthPageFrame({ children }: PropsWithChildren) {
  return (
    <main className="auth-page min-h-screen bg-background px-5 py-6 text-foreground sm:px-8 sm:py-8">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <Link aria-label="NEXORA home" className="brand-lockup" to="/">
          <span aria-hidden="true" className="brand-symbol">N</span>
          <span>NEXORA</span>
        </Link>
        <ThemeToggle />
      </header>
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center py-10 sm:py-14">
        <AnimatedContent className="mx-auto w-full max-w-md" distance={18}>
          <SpotlightCard className="rounded-3xl border border-border/80 bg-surface p-6 shadow-xs sm:p-8">
            {children}
          </SpotlightCard>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            A calmer way to move work forward.
          </p>
        </AnimatedContent>
      </div>
    </main>
  )
}
