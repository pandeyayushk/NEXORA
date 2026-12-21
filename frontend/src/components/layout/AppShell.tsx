import { ThemeToggle } from '@/components/ui/ThemeToggle'

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <a aria-label="NEXORA home" className="brand-lockup" href="/">
          <span aria-hidden="true" className="brand-symbol">N</span>
          <span>NEXORA</span>
        </a>
        <ThemeToggle />
      </header>

      <main>
        <section aria-labelledby="welcome-title" className="welcome-panel">
          <p className="eyebrow">A clearer way to work together</p>
          <h1 className="welcome-title" id="welcome-title">
            Make room for <span className="welcome-title-accent">good work.</span>
          </h1>
          <p className="welcome-copy">
            NEXORA gives your team a calm, considered place to bring projects
            forward. This foundation is ready for the work ahead.
          </p>
          <div aria-label="Theme token preview" className="theme-samples">
            <button className="sample-button" type="button">Primary action</button>
            <span className="sample-status sample-status-success">On track</span>
            <span className="sample-status sample-status-destructive">Needs attention</span>
          </div>
        </section>
      </main>
    </div>
  )
}
