import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { THEME_PALETTES } from '@/app/theme'
import { useTheme } from '@/app/useTheme'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

type ShowcaseView = 'board' | 'tasks' | 'members'

const views: { id: ShowcaseView; label: string }[] = [
  { id: 'board', label: 'Board' },
  { id: 'tasks', label: 'My Tasks' },
  { id: 'members', label: 'Members' },
]

export function LandingPage() {
  const { palette, setPalette } = useTheme()
  const [activeView, setActiveView] = useState<ShowcaseView>('board')

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
        <Link aria-label="NEXORA home" className="brand-lockup shrink-0" to="/">
          <span aria-hidden="true" className="brand-symbol">N</span>
          <span className="hidden sm:inline">NEXORA</span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link className="landing-signin-link" to="/login">
            Sign in
          </Link>
          <Link className="landing-cta-pill" to="/register">
            <span>Get started</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16 lg:pt-20">
        <section aria-labelledby="landing-hero-heading" className="mx-auto max-w-3xl text-center">
          <h1
            className="text-4xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl sm:leading-[1.03]"
            id="landing-hero-heading"
          >
            Shared work,
            <span className="block text-primary">minus the noise.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Focused workspaces, four-stage task boards, and a calm personal queue—styled in colors you actually enjoy working in.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link className="workspace-primary-action justify-center rounded-full px-6" to="/register">
              Start a workspace
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className="workspace-secondary-action justify-center rounded-full px-6" to="/login">
              Sign in
            </Link>
          </div>
        </section>

        <section aria-label="Interactive product preview" className="mt-12 sm:mt-16">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="inline-flex rounded-full border border-border bg-surface p-1" role="tablist" aria-label="Preview workspace views">
              {views.map((view) => {
                const selected = activeView === view.id
                return (
                  <button
                    aria-selected={selected}
                    className={`landing-view-tab${selected ? ' is-selected' : ''}`}
                    key={view.id}
                    onClick={() => setActiveView(view.id)}
                    role="tab"
                    type="button"
                  >
                    {view.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2" role="group" aria-label="Theme color palette">
              <span className="hidden text-xs font-medium text-muted-foreground sm:inline">Palette</span>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1.5">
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

          <div className="landing-frame">
            <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide text-foreground">Studio</span>
                <span className="text-xs text-muted-foreground">/</span>
                <span className="text-xs text-muted-foreground">
                  {activeView === 'board' ? 'Workspace tasks' : activeView === 'tasks' ? 'My Tasks' : 'Members'}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {activeView === 'board' ? '4 stages' : activeView === 'tasks' ? 'Assigned to you' : 'Owner & Member roles'}
              </span>
            </div>

            {activeView === 'board' && (
              <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
                <div className="landing-stage">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>To Do</span>
                    <span>2</span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    <div className="landing-mini-card">
                      <p className="text-sm font-medium text-foreground">Finalize Q1 roadmap</p>
                      <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="task-priority priority-high">High</span>
                        <span>Jan 12</span>
                      </div>
                    </div>
                    <div className="landing-mini-card">
                      <p className="text-sm font-medium text-foreground">Invite design leads</p>
                      <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="task-priority priority-low">Low</span>
                        <span>Jan 15</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="landing-stage">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>In Progress</span>
                    <span>1</span>
                  </div>
                  <div className="mt-3">
                    <div className="landing-mini-card">
                      <p className="text-sm font-medium text-foreground">Navigation pill polish</p>
                      <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="task-priority priority-high">High</span>
                        <span>Asha R.</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="landing-stage">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Completed</span>
                    <span>1</span>
                  </div>
                  <div className="mt-3">
                    <div className="landing-mini-card opacity-85">
                      <p className="text-sm font-medium text-foreground">Create Studio workspace</p>
                      <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
                        <span className="task-priority priority-low">Done</span>
                        <span>Sam K.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'tasks' && (
              <div className="divide-y divide-border p-4 sm:px-6 sm:py-3">
                {[
                  { title: 'Navigation pill polish', workspace: 'Studio', status: 'In Progress', priority: 'High', tone: 'high' },
                  { title: 'Finalize Q1 roadmap', workspace: 'Studio', status: 'To Do', priority: 'High', tone: 'high' },
                  { title: 'Review research notes', workspace: 'Research', status: 'In Review', priority: 'Low', tone: 'low' },
                ].map((item) => (
                  <div className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center" key={item.title}>
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.workspace}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`task-priority priority-${item.tone}`}>{item.priority}</span>
                      <span className="my-task-status">{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeView === 'members' && (
              <div className="divide-y divide-border p-4 sm:px-6 sm:py-3">
                {[
                  { name: 'Asha Rao', email: 'asha@studio.team', role: 'Owner', initials: 'AR' },
                  { name: 'Sam Kapoor', email: 'sam@studio.team', role: 'Member', initials: 'SK' },
                  { name: 'Bea Lin', email: 'bea@studio.team', role: 'Member', initials: 'BL' },
                ].map((person) => (
                  <div className="flex items-center justify-between gap-3 py-3.5" key={person.email}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="member-avatar size-9 text-xs">{person.initials}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{person.email}</p>
                      </div>
                    </div>
                    <span className="workspace-role-badge">{person.role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section aria-label="Core principles" className="mt-16 border-t border-border pt-10 sm:mt-20 sm:pt-12">
          <div className="grid gap-8 sm:grid-cols-3 sm:gap-10">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Workspaces that stay tidy</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Keep each team in its own space and switch contexts from the top bar in one click.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Guardrails on every card</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Tasks move cleanly from To Do through Review to Done, so nothing skips a step.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">A space that fits your mood</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Six bright palettes in light or dark mode—easy on the eyes from morning standup to wrap-up.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-border px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:px-8">
        <span>NEXORA · A calmer way to move work forward.</span>
        <div className="flex items-center gap-5">
          <Link className="hover:text-foreground" to="/login">Sign in</Link>
          <Link className="hover:text-foreground" to="/register">Create account</Link>
        </div>
      </footer>
    </div>
  )
}
