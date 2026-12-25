import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { THEME_PALETTES } from '@/app/theme'
import { useTheme } from '@/app/useTheme'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

type DemoStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED'
type DemoPriority = 'HIGH' | 'MEDIUM' | 'LOW'

const statusMeta: Record<DemoStatus, {
  label: string
  step: number
  next: { label: string; to: DemoStatus }[]
}> = {
  TODO: {
    label: 'To Do',
    step: 1,
    next: [{ label: 'Start work', to: 'IN_PROGRESS' }],
  },
  IN_PROGRESS: {
    label: 'In Progress',
    step: 2,
    next: [{ label: 'Send to review', to: 'IN_REVIEW' }],
  },
  IN_REVIEW: {
    label: 'In Review',
    step: 3,
    next: [
      { label: 'Back to progress', to: 'IN_PROGRESS' },
      { label: 'Mark completed', to: 'COMPLETED' },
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

const architectureItems = [
  {
    index: '01',
    title: 'Workspace isolation',
    body: 'Each team keeps its own board, members, and settings. Switch workspaces from the top bar without losing context.',
  },
  {
    index: '02',
    title: 'Explicit task transitions',
    body: 'Cards advance deliberately from To Do to In Progress, In Review, and Completed—no skipped review steps.',
  },
  {
    index: '03',
    title: 'Cross-workspace My Tasks',
    body: 'Every task assigned to you lands in one personal queue, filterable by status, priority, and workspace.',
  },
  {
    index: '04',
    title: 'Owner & Member roles',
    body: 'Owners control workspace details and membership while creators and owners retain task deletion authority.',
  },
]

export function LandingPage() {
  const { palette, setPalette } = useTheme()
  const [status, setStatus] = useState<DemoStatus>('IN_PROGRESS')
  const [priority, setPriority] = useState<DemoPriority>('HIGH')
  const [workspace, setWorkspace] = useState<'Studio' | 'Platform'>('Studio')

  const currentMeta = statusMeta[status]

  return (
    <div className="landing-canvas min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4">
          <Link aria-label="NEXORA home" className="brand-lockup shrink-0" to="/">
            <span aria-hidden="true" className="brand-symbol">N</span>
            <span className="hidden sm:inline">NEXORA</span>
          </Link>
          <span className="hidden border-l border-border pl-4 font-mono text-[0.7rem] tracking-wider text-muted-foreground md:inline">
            WORKSPACES & TASK FLOW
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
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
              01 / Collaborative Workspace Platform
            </p>
            <h1
              className="mt-4 text-[2.35rem] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-[4.15rem]"
              id="landing-hero-heading"
            >
              Keep every team’s tasks moving in order.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Separate workspaces for each team, structured four-stage status transitions, and a unified My Tasks view—wrapped in bright themes built for long days.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link className="workspace-primary-action justify-center rounded-full px-6" to="/register">
                Open a workspace
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link className="workspace-secondary-action justify-center rounded-full px-6" to="/login">
                Sign in
                <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
              </Link>
            </div>

            <div className="mt-10 border-t border-border pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-muted-foreground">
                    Live Theme Palette
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Click any swatch to re-skin the workspace right here.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2" role="group" aria-label="Theme color palette">
                  {THEME_PALETTES.map((option) => {
                    const selected = palette === option.id
                    return (
                      <button
                        aria-label={option.name}
                        aria-pressed={selected}
                        className={`landing-swatch-dot${selected ? ' is-selected' : ''}`}
                        key={option.id}
                        onClick={() => setPalette(option.id)}
                        style={{ backgroundColor: option.swatches[0] }}
                        title={option.name}
                        type="button"
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <aside aria-label="Interactive task state machine preview" className="lg:col-span-5">
            <div className="landing-computer">
              <div className="landing-monitor-bezel">
                <div aria-hidden="true" className="landing-monitor-camera">
                  <span className="landing-monitor-lens" />
                </div>

                <div className="landing-monitor-screen">
                  <div aria-hidden="true" className="landing-monitor-chrome">
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-border" />
                      <span className="size-2 rounded-full bg-border" />
                      <span className="size-2 rounded-full bg-border" />
                    </div>
                    <span className="landing-monitor-url">nexora.app / {workspace.toLowerCase()}</span>
                    <span className="w-8" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-1.5" role="group" aria-label="Sample workspace">
                      {(['Studio', 'Platform'] as const).map((name) => (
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
                      STAGE {currentMeta.step}/4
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
                      {workspace === 'Studio'
                        ? 'Ship workspace invite permissions'
                        : 'Verify MongoDB replica-set session cleanup'}
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                      {status === 'COMPLETED'
                        ? 'Task completed. Completed tasks stay locked to preserve workspace audit history.'
                        : 'Try stepping this task forward—NEXORA enforces valid status transitions at the API boundary.'}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-3.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span aria-hidden="true" className="task-avatar">AR</span>
                        <span>Assigned to Asha Rao · {workspace}</span>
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
                          <span>Reset demo task</span>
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
          </aside>
        </section>

        <section aria-label="How NEXORA is structured" className="mt-16 border-t border-border pt-10 sm:mt-24 sm:pt-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {architectureItems.map((item) => (
              <div className="border-l border-border pl-4" key={item.index}>
                <span className="font-mono text-xs font-semibold text-primary">{item.index}</span>
                <h2 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Get started" className="mt-16 rounded-2xl border border-border bg-surface p-6 sm:mt-20 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
              Start organizing your first workspace.
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Create an account, invite teammates by email, and pick the palette you want to work in.
            </p>
          </div>
          <div className="mt-5 flex shrink-0 flex-wrap gap-3 sm:mt-0">
            <Link className="workspace-primary-action rounded-full px-5" to="/register">
              Create account
            </Link>
            <Link className="workspace-secondary-action rounded-full px-5" to="/login">
              Sign in
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-border px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8 lg:px-12">
        <span className="font-mono">NEXORA · Workspaces, Tasks & Team Flow</span>
        <div className="flex items-center gap-5">
          <Link className="hover:text-foreground" to="/login">Sign in</Link>
          <Link className="hover:text-foreground" to="/register">Create account</Link>
        </div>
      </footer>
    </div>
  )
}
