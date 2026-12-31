import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  FolderKanban,
  KanbanSquare,
  LayoutDashboard,
  ListTodo,
  Play,
  RotateCcw,
  Settings2,
  UsersRound,
  Wifi,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedContent } from '@/components/reactbits/AnimatedContent'
import { isSiteIntroActive, subscribeSiteIntroOpening } from '@/components/shared/siteIntroState'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

type DemoStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED'
type DemoPriority = 'HIGH' | 'MEDIUM' | 'LOW'
type DemoWorkspace = 'Product Team' | 'Marketing'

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

const workflowDetails = [
  {
    Icon: FolderKanban,
    title: 'Dedicated spaces for every team',
    body: 'Keep product, marketing, and client projects in separate workspaces and switch between them from the top bar without mixing tasks.',
  },
  {
    Icon: KanbanSquare,
    title: 'A board that follows real work',
    body: 'Every task carries a clear priority, due date, description, and owner as it moves through To Do, In Progress, Review, and Done.',
  },
  {
    Icon: ListTodo,
    title: 'One personal list across everything',
    body: 'Open My Tasks to see everything assigned to you in one place, then filter by status, priority, or workspace in seconds.',
  },
  {
    Icon: UsersRound,
    title: 'Clear team roles from day one',
    body: 'Add teammates by email, decide who owns workspace settings, and keep task ownership easy to follow as your group grows.',
  },
]

const dockApps = [
  { label: 'Overview', Icon: LayoutDashboard },
  { label: 'Board', Icon: ClipboardList },
  { label: 'My Tasks', Icon: ListTodo },
  { label: 'Members', Icon: UsersRound },
  { label: 'Settings', Icon: Settings2 },
]

export function LandingPage() {
  const [status, setStatus] = useState<DemoStatus>('IN_PROGRESS')
  const [priority, setPriority] = useState<DemoPriority>('HIGH')
  const [workspace, setWorkspace] = useState<DemoWorkspace>('Product Team')
  const [macEntered, setMacEntered] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [macAnimKey, setMacAnimKey] = useState(0)

  useEffect(() => {
    if (macEntered) return
    const triggerEnter = () => {
      window.requestAnimationFrame(() => setMacEntered(true))
    }
    if (!isSiteIntroActive()) {
      const immediateId = window.requestAnimationFrame(triggerEnter)
      return () => window.cancelAnimationFrame(immediateId)
    }
    const unsubscribe = subscribeSiteIntroOpening(triggerEnter)
    const fallbackTimer = window.setTimeout(triggerEnter, 2000)
    return () => {
      unsubscribe()
      window.clearTimeout(fallbackTimer)
    }
  }, [macEntered])

  const replayMacIntro = () => {
    setMacEntered(false)
    setMacAnimKey((current) => current + 1)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setMacEntered(true))
    })
  }

  const currentMeta = statusMeta[status]
  const sample = workspaceSamples[workspace]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed right-4 top-4 z-30 hidden sm:block">
        <div className="pointer-events-auto rounded-full bg-surface/80 backdrop-blur-md">
          <ThemeToggle />
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-8">
        <section aria-label="macOS showcase" className="macos-hero-stage">
          <div className={`macos-hardware${macEntered ? ' is-entered' : ''}`} key={macAnimKey}>
            <div className="macos-bezel">
              <div aria-hidden="true" className="macos-notch">
                <span className="macos-camera" />
              </div>

              <div className="macos-desktop">
                <div aria-hidden="true" className="macos-menubar">
                  <div className="flex items-center gap-3.5">
                    <span className="font-semibold text-foreground">NEXORA</span>
                    <span className="hidden text-muted-foreground sm:inline">Workspaces</span>
                    <span className="hidden text-muted-foreground sm:inline">Board</span>
                    <span className="hidden text-muted-foreground md:inline">Tasks</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-muted-foreground">
                    <Wifi className="size-3" />
                    <span className="hidden sm:inline">Thu 8:30 PM</span>
                  </div>
                </div>

                <div className="macos-desktop-body">
                  <div className="macos-app-window">
                    <div className="macos-window-bar">
                      <div aria-hidden="true" className="flex items-center gap-1.5">
                        <span className="macos-dot is-red" />
                        <span className="macos-dot is-yellow" />
                        <span className="macos-dot is-green" />
                      </div>
                      <span aria-hidden="true" className="macos-address-pill">nexora.app</span>
                      <button
                        aria-label="Replay MacBook intro animation"
                        className="macos-replay-btn"
                        onClick={replayMacIntro}
                        title="Replay MacBook animation"
                        type="button"
                      >
                        <Play aria-hidden="true" className="size-3" />
                      </button>
                    </div>

                    <div className="macos-window-stage">
                      <span className="macos-wordmark">NEXORA</span>
                      <p className="mt-2.5 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
                        Team workspaces, clear task boards, and a calm personal queue.
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        <Link className="workspace-primary-action rounded-full px-5" to="/register">
                          Open a workspace
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                        <Link className="workspace-secondary-action rounded-full px-5" to="/login">
                          Sign in
                        </Link>
                        <a className="workspace-secondary-action rounded-full px-4" href="#details">
                          See how it works
                          <ArrowDown aria-hidden="true" className="size-4 text-muted-foreground" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div aria-hidden="true" className="macos-dock-wrap">
                  <div className="macos-dock">
                    {dockApps.map(({ label, Icon }) => (
                      <span className="macos-dock-item" key={label} title={label}>
                        <Icon className="size-4" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div aria-hidden="true" className="macos-deck">
              <span className="macos-deck-notch" />
            </div>
          </div>

          <a className="macos-scroll-cue" href="#details">
            <span>Scroll to explore</span>
            <ArrowDown aria-hidden="true" className="size-3.5" />
          </a>
        </section>

        <section
          aria-labelledby="landing-hero-heading"
          className="mt-8 grid items-center gap-12 border-t border-border pt-16 sm:mt-12 sm:pt-20 lg:grid-cols-12 lg:gap-12"
          id="details"
        >
          <AnimatedContent className="lg:col-span-6" distance={18}>
            <h1
              className="text-[2.15rem] font-semibold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-5xl"
              id="landing-hero-heading"
            >
              Keep every project, task, and teammate on the same page.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-[1.0625rem]">
              Create shared workspaces for each team, track tasks from To Do to Done with clear priorities and due dates, and keep everything assigned to you in one calm place.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link className="workspace-primary-action justify-center rounded-full px-6" to="/register">
                Create free workspace
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link className="workspace-secondary-action justify-center rounded-full px-6" to="/login">
                Sign in
              </Link>
            </div>
          </AnimatedContent>

          <AnimatedContent className="lg:col-span-6" delayMs={80} distance={18}>
            <aside aria-label="Interactive task preview" className="landing-workflow-card">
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

              <div className="p-4 sm:p-6">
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
            </aside>
          </AnimatedContent>
        </section>

        <section aria-labelledby="landing-workflow-heading" className="mt-20 border-t border-border pt-14 sm:mt-24 sm:pt-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2
                className="text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-3xl"
                id="landing-workflow-heading"
              >
                Built for calm, everyday teamwork.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Nothing buried in menus or noisy notifications. Just clear boards, honest progress, and spaces people enjoy opening.
              </p>
            </div>

            <div className="divide-y divide-border border-t border-border lg:col-span-8 lg:border-t-0">
              {workflowDetails.map(({ Icon, title, body }, index) => (
                <AnimatedContent delayMs={index * 55} distance={12} key={title}>
                  <div className="flex items-start gap-4 py-6 first:pt-6 lg:first:pt-0">
                    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-elevated text-primary">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{body}</p>
                    </div>
                  </div>
                </AnimatedContent>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Get started" className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-border pt-12 sm:mt-20 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl">
              Start your first workspace in under a minute.
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Free to set up—invite your teammates whenever you’re ready.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="workspace-primary-action rounded-full px-6" to="/register">
              Get started free
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className="workspace-secondary-action rounded-full px-5" to="/login">
              Sign in
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-border px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8">
        <span>NEXORA · Team workspaces, task boards, and personal focus</span>
        <div className="flex items-center gap-5">
          <Link className="hover:text-foreground" to="/login">Sign in</Link>
          <Link className="hover:text-foreground" to="/register">Create account</Link>
        </div>
      </footer>
    </div>
  )
}
