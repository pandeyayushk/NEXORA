import { useEffect, useState } from 'react'

type PageLoaderProps = {
  label?: string
  fullScreen?: boolean
}

export function PageLoader({ label = 'Loading page…', fullScreen = false }: PageLoaderProps) {
  const [progress, setProgress] = useState(18)

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setProgress(46), 140),
      window.setTimeout(() => setProgress(72), 480),
      window.setTimeout(() => setProgress(88), 1100),
      window.setTimeout(() => setProgress(94), 2200),
    ]
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [])

  return (
    <div
      aria-live="polite"
      className={`page-loader${fullScreen ? ' is-fullscreen' : ''}`}
      role="status"
    >
      <div aria-hidden="true" className="page-loader-top-rail">
        <span className="page-loader-top-fill" style={{ width: `${progress}%` }} />
      </div>

      <div aria-hidden="true" className="page-loader-orbit">
        <span className="page-loader-ring" />
        <span className="page-loader-ring-secondary" />
        <span className="page-loader-core">N</span>
      </div>

      <div className="page-loader-progress-wrap">
        <div
          aria-label={label}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={progress}
          className="page-loader-track"
          role="progressbar"
        >
          <span className="page-loader-fill" style={{ width: `${progress}%` }} />
        </div>
        <span aria-hidden="true" className="page-loader-percent">{progress}%</span>
      </div>

      <p className="page-loader-label">{label}</p>
    </div>
  )
}
