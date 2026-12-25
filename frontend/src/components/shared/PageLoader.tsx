type PageLoaderProps = {
  label?: string
  fullScreen?: boolean
}

export function PageLoader({ label = 'Loading page…', fullScreen = false }: PageLoaderProps) {
  return (
    <div
      aria-live="polite"
      className={`page-loader${fullScreen ? ' is-fullscreen' : ''}`}
      role="status"
    >
      <div aria-hidden="true" className="page-loader-orbit">
        <span className="page-loader-ring" />
        <span className="page-loader-ring-secondary" />
        <span className="page-loader-core">N</span>
      </div>
      <div aria-hidden="true" className="page-loader-track">
        <span className="page-loader-bar" />
      </div>
      <p className="page-loader-label">{label}</p>
    </div>
  )
}
