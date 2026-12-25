import { ArrowUpRight, Home } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Magnet } from '@/components/reactbits/Magnet'

export function NotFoundPage() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <main aria-labelledby="not-found-heading" className="not-found-page">
      <div aria-hidden="true" className="not-found-static" />
      <div aria-hidden="true" className="not-found-scanlines" />
      <div aria-hidden="true" className="not-found-vignette" />

      <div className="not-found-content">
        <div aria-hidden="true" className="not-found-code" data-text="404">
          404
        </div>

        <h1
          className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-4xl"
          id="not-found-heading"
        >
          This channel went dark.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-400 sm:text-base">
          The page <span className="font-mono text-zinc-300">{location.pathname}</span> no longer broadcasts. Head back while we trace the signal.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Magnet magnetStrength={6} padding={28}>
            <Link className="not-found-home-pill" to="/">
              <Home aria-hidden="true" className="size-4" />
              <span>Back home</span>
            </Link>
          </Magnet>
          <Link className="not-found-secondary-link" to="/settings">
            <span>Settings</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        <p className="mt-12 font-mono text-xs tracking-wider text-zinc-500">
          No carrier · CH 404 ·{' '}
          <button
            className="underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-zinc-200"
            onClick={() => navigate(-1)}
            type="button"
          >
            Retry
          </button>{' '}
          /
        </p>
      </div>
    </main>
  )
}
