import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { BlurText } from '@/components/reactbits/BlurText'
import { Magnet } from '@/components/reactbits/Magnet'
import { ShinyText } from '@/components/reactbits/ShinyText'
import { SpotlightCard } from '@/components/reactbits/SpotlightCard'
import { StarBorder } from '@/components/reactbits/StarBorder'
import { TiltedCard } from '@/components/reactbits/TiltedCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

type DemoStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED'
type DemoPriority = 'HIGH' | 'MEDIUM' | 'LOW'
type DemoWorkspace = 'Product Team' | 'Marketing'
type BootPhase = 'power' | 'typing' | 'focus-o' | 'portal' | 'ready'

const BOOT_WORD = 'NEXORA'

const statusMeta: Record<DemoStatus, {
  label: string
  step: number
  next: { label: string; to: DemoStatus }[]
}> = {
  TODO: {
    label: 'To Do',
    step: 1,
    next: [{ label: 'Start task', to: 'IN_PROGRESS' }],
  },
  IN_PROGRESS: {
    label: 'In Progress',
    step: 2,
    next: [{ label: 'Send for review', to: 'IN_REVIEW' }],
  },
  IN_REVIEW: {
    label: 'In Review',
    step: 3,
    next: [
      { label: 'Back to in progress', to: 'IN_PROGRESS' },
      { label: 'Mark as done', to: 'COMPLETED' },
    ],
  },
  COMPLETED: {
    label: 'Completed',
    step: 4,
    next: [],
  },
}

const stageOrder: DemoStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED']

const priorityOptions: { value: DemoPriority; label: string }[] = [
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'LOW', label: 'Low' },
]

const workspaceSamples: Record<DemoWorkspace, {
  slug: string
  title: string
  assignee: string
  initials: string
  due: string
}> = {
  'Product Team': {
    slug: 'product-team',
    title: 'Finalize onboarding checklist for new teammates',
    assignee: 'Asha Rao',
    initials: 'AR',
    due: 'Due Jan 12',
  },
  Marketing: {
    slug: 'marketing',
    title: 'Publish spring launch announcement & press kit',
    assignee: 'Sam Kapoor',
    initials: 'SK',
    due: 'Due Jan 18',
  },
}

const featureHighlights = [
  {
    title: 'Shared Workspaces',
    detail: 'Dedicated spaces for every team or project',
  },
  {
    title: '4-Stage Task Board',
    detail: 'To Do, In Progress, In Review & Completed',
  },
  {
    title: 'Personal My Tasks',
    detail: 'Filter your queue by status, priority & team',
  },
]

const productFeatures = [
  {
    index: '01',
    title: 'Separate spaces for every team',
    body: 'Create workspaces for product, marketing, or client projects and jump between them anytime from your top bar.',
  },
  {
    index: '02',
    title: 'Track work from start to finish',
    body: 'See every task on a clear four-column board with priorities, due dates, descriptions, and assigned teammates.',
  },
  {
    index: '03',
    title: 'Everything assigned to you, in one list',
    body: 'Open My Tasks to see all your work across every workspace—and filter instantly by status, priority, or project.',
  },
  {
    index: '04',
    title: 'Simple team roles and permissions',
    body: 'Invite existing members by email, assign workspace owners, and keep team settings and task ownership tidy.',
  },
]

export function LandingPage() {
  const [status, setStatus] = useState<DemoStatus>('IN_PROGRESS')
  const [priority, setPriority] = useState<DemoPriority>('HIGH')
  const [workspace, setWorkspace] = useState<DemoWorkspace>('Product Team')
  const [bootRun, setBootRun] = useState(0)
  const [bootPhase, setBootPhase] = useState<BootPhase>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'ready'
      : 'power',
  )
  const [typedCount, setTypedCount] = useState(0)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const baseDelay = bootRun === 0 ? 1550 : 0
    const timers: number[] = []
    timers.push(window.setTimeout(() => {
      setBootPhase('typing')
      setTypedCount(1)
    }, baseDelay + 320))

    for (let index = 2; index <= BOOT_WORD.length; index += 1) {
      timers.push(window.setTimeout(() => {
        setTypedCount(index)
      }, baseDelay + 320 + (index - 1) * 125))
    }

    timers.push(window.setTimeout(() => setBootPhase('focus-o'), baseDelay + 1180))
    timers.push(window.setTimeout(() => setBootPhase('portal'), baseDelay + 1680))
    timers.push(window.setTimeout(() => setBootPhase('ready'), baseDelay + 2320))

    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [bootRun])

  const replayBoot = () => {
    setTypedCount(0)
    setBootPhase('power')
    setBootRun((current) => current + 1)
  }

  const currentMeta = statusMeta[status]
  const sample = workspaceSamples[workspace]

  return (
    <div className="landing-canvas min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4">
          <Link aria-label="NEXORA home" className="brand-lockup shrink-0" to="/">
            <span aria-hidden="true" className="brand-symbol">N</span>
            <span className="hidden sm:inline">NEXORA</span>
          </Link>
          <span className="hidden border-l border-border pl-4 font-mono text-[0.7rem] tracking-wider text-muted-foreground md:inline">
            TEAM WORKSPACES & TASKS
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link className="landing-signin-link" to="/login">
            Sign in
          </Link>
          <Link className="landing-cta-pill" to="/register">
            <span>Create account</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-12 lg:pt-20">
        <section aria-labelledby="landing-hero-heading" className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7 lg:pr-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em]">
              <ShinyText text="ORGANIZE PROJECTS TOGETHER" />
            </p>
            <h1
              className="mt-4 text-[2.25rem] font-semibold leading-[1.04] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[3.85rem]"
              id="landing-hero-heading"
            >
              <BlurText
                delayMs={42}
                startDelayMs={700}
                text="Keep every project, task, and teammate on the same page."
              />
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Create shared workspaces for each team, guide tasks from To Do to Done with clear priorities and due dates, and check everything assigned to you in one personal view.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Magnet magnetStrength={6} padding={36} wrapperClassName="w-full sm:w-auto">
                <StarBorder className="w-full sm:w-auto" speed="4.5s">
                  <Link className="workspace-primary-action w-full justify-center rounded-full px-6 sm:w-auto" to="/register">
                    Create free workspace
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </StarBorder>
              </Magnet>
              <Link className="workspace-secondary-action justify-center rounded-full px-6" to="/login">
                Sign in
                <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
              </Link>
            </div>

            <dl className="mt-10 grid gap-5 border-t border-border pt-6 sm:grid-cols-3">
              {featureHighlights.map((item) => (
                <div key={item.title}>
                  <dt className="text-sm font-semibold text-foreground">{item.title}</dt>
                  <dd className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <aside aria-label="Interactive task preview" className="lg:col-span-5">
            <TiltedCard rotateAmplitude={3.5} scaleOnHover={1.01}>
              <div className="landing-computer">
              <div className="landing-monitor-bezel">
                <div aria-hidden="true" className="landing-monitor-camera">
                  <span className="landing-monitor-lens" />
                </div>

                <div className="landing-monitor-screen">
                  {bootPhase !== 'ready' && (
                    <div aria-hidden="true" className={`landing-boot-overlay is-${bootPhase}`}>
                      <div className="landing-boot-scanline" />
                      {bootPhase !== 'power' && (
                        <div className="landing-boot-wordmark">
                          {BOOT_WORD.split('').map((char, index) => {
                            const visible = index < typedCount
                            const isO = char === 'O'
                            return (
                              <span
                                className={`landing-boot-char${visible ? ' is-visible' : ''}${isO ? ' is-o-char' : ' is-side-char'}`}
                                key={`${char}-${index}`}
                              >
                                {isO && (bootPhase === 'focus-o' || bootPhase === 'portal') ? (
                                  <span className="landing-boot-o-ring" />
                                ) : (
                                  char
                                )}
                              </span>
                            )
                          })}
                          {bootPhase === 'typing' && <span className="landing-boot-cursor" />}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="landing-monitor-chrome">
                    <div aria-hidden="true" className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-border" />
                      <span className="size-2 rounded-full bg-border" />
                      <span className="size-2 rounded-full bg-border" />
                    </div>
                    <span aria-hidden="true" className="landing-monitor-url">nexora.app / {sample.slug}</span>
                    <button
                      aria-label="Replay screen boot animation"
                      className="landing-monitor-replay"
                      onClick={replayBoot}
                      title="Replay startup animation"
                      type="button"
                    >
                      <Play aria-hidden="true" className="size-3" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-1.5" role="group" aria-label="Sample workspace">
                      {(['Product Team', 'Marketing'] as const).map((name) => (
                        <button
                          aria-pressed={workspace === name}
                          className={`landing-ws-chip${workspace === name ? ' is-active' : ''}`}
                          key={name}
                          onClick={() => setWorkspace(name)}
                          type="button"
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-[0.7rem] text-muted-foreground">
                      Step {currentMeta.step} of 4
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                      {stageOrder.map((stage) => {
                        const active = statusMeta[stage].step <= currentMeta.step
                        return (
                          <span
                            className={`h-1.5 rounded-full transition-colors ${active ? 'bg-primary' : 'bg-surface-elevated'}`}
                            key={stage}
                          />
                        )
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <span className="my-task-status text-foreground">{currentMeta.label}</span>
                      <div className="flex items-center gap-1" role="group" aria-label="Sample task priority">
                        {priorityOptions.map((item) => (
                          <button
                            aria-pressed={priority === item.value}
                            className={`landing-priority-chip${priority === item.value ? ' is-active' : ''}`}
                            key={item.value}
                            onClick={() => setPriority(item.value)}
                            type="button"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <h2 className="mt-4 text-base font-semibold tracking-[-0.025em] text-foreground sm:text-lg">
                      {sample.title}
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                      {status === 'COMPLETED'
                        ? 'All wrapped up! Completed tasks stay saved so your team always has a clear record of finished work.'
                        : 'Click below to move this task step by step—from To Do, into In Progress, through Review, and Done.'}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-3.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span aria-hidden="true" className="task-avatar">{sample.initials}</span>
                        <span>{sample.assignee}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays aria-hidden="true" className="size-3.5" />
                          {sample.due}
                        </span>
                      </div>
                      <span className={`task-priority priority-${priority.toLowerCase()}`}>
                        {priorityOptions.find((item) => item.value === priority)?.label}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {currentMeta.next.length > 0 ? (
                        currentMeta.next.map((action) => (
                          <button
                            className={action.to === 'COMPLETED' || currentMeta.next.length === 1 ? 'landing-action-primary' : 'landing-action-secondary'}
                            key={action.to}
                            onClick={() => setStatus(action.to)}
                            type="button"
                          >
                            {action.to === 'COMPLETED' && <Check aria-hidden="true" className="size-3.5" />}
                            <span>{action.label}</span>
                            {action.to !== 'COMPLETED' && <ArrowRight aria-hidden="true" className="size-3.5" />}
                          </button>
                        ))
                      ) : (
                        <button
                          className="landing-action-secondary"
                          onClick={() => setStatus('TODO')}
                          type="button"
                        >
                          <RotateCcw aria-hidden="true" className="size-3.5" />
                          <span>Try workflow again</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div aria-hidden="true" className="landing-monitor-chin">
                  <span className="landing-monitor-power" />
                </div>
              </div>

              <div aria-hidden="true" className="landing-monitor-stand" />
              <div aria-hidden="true" className="landing-monitor-base" />
            </div>
            </TiltedCard>
          </aside>
        </section>

        <section aria-label="Key features" className="mt-16 border-t border-border pt-10 sm:mt-24 sm:pt-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {productFeatures.map((item, index) => (
              <AnimatedContent className="h-full" delayMs={index * 70} distance={18} key={item.index}>
                <SpotlightCard className="h-full rounded-2xl border border-border bg-surface p-5">
                  <span className="font-mono text-xs font-semibold text-primary">{item.index}</span>
                  <h2 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </section>

        <section aria-label="Get started" className="mt-16 sm:mt-20">
          <SpotlightCard className="rounded-2xl border border-border bg-surface p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
                Ready to organize your team’s work?
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Set up a workspace in under a minute, invite your teammates, and start tracking tasks together.
              </p>
            </div>
            <div className="mt-5 flex shrink-0 flex-wrap gap-3 sm:mt-0">
              <Magnet magnetStrength={6} padding={32}>
                <Link className="workspace-primary-action rounded-full px-5" to="/register">
                  Get started free
                </Link>
              </Magnet>
              <Link className="workspace-secondary-action rounded-full px-5" to="/login">
                Sign in
              </Link>
            </div>
          </SpotlightCard>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-border px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8 lg:px-12">
        <span>NEXORA · Team workspaces, task boards, and personal focus</span>
        <div className="flex items-center gap-5">
          <Link className="hover:text-foreground" to="/login">Sign in</Link>
          <Link className="hover:text-foreground" to="/register">Create account</Link>
        </div>
      </footer>
    </div>
  )
}
