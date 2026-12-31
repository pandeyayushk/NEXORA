import { useEffect, useState } from 'react'
import { markSiteIntroOpening, startSiteIntro } from './siteIntroState'

type IntroPhase = 'writing' | 'focus-o' | 'portal' | 'done'

const INTRO_WORD = 'NEXORA'

export function SiteIntroOverlay() {
  const [phase, setPhase] = useState<IntroPhase>(() => {
    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      markSiteIntroOpening()
      return 'done'
    }
    startSiteIntro()
    return 'writing'
  })
  const [visibleChars, setVisibleChars] = useState(1)
  const [progress, setProgress] = useState(16)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markSiteIntroOpening()
      return
    }

    startSiteIntro()
    const timers: number[] = []

    for (let index = 2; index <= INTRO_WORD.length; index += 1) {
      timers.push(window.setTimeout(() => {
        setVisibleChars(index)
        setProgress(Math.round((index / INTRO_WORD.length) * 72))
      }, 110 + (index - 1) * 145))
    }

    timers.push(window.setTimeout(() => {
      setPhase('focus-o')
      setProgress(88)
    }, 1180))
    timers.push(window.setTimeout(() => {
      setPhase('portal')
      setProgress(100)
      markSiteIntroOpening()
    }, 1780))
    timers.push(window.setTimeout(() => setPhase('done'), 2650))

    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [])

  if (phase === 'done') {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className={`site-intro-overlay is-${phase}`}
      data-testid="site-intro-overlay"
    >
      <div className="page-loader-top-rail">
        <span className="page-loader-top-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="site-intro-wordmark">
        {INTRO_WORD.split('').map((char, index) => {
          const isVisible = index < visibleChars
          const isO = char === 'O'
          return (
            <span
              className={`site-intro-char${isVisible ? ' is-visible' : ''}${isO ? ' is-o-char' : ' is-side-char'}`}
              key={`${char}-${index}`}
            >
              {isO && (phase === 'focus-o' || phase === 'portal') ? (
                <span className="site-intro-o-ring" />
              ) : (
                char
              )}
            </span>
          )
        })}
      </div>

      <div className="site-intro-progress">
        <span className="site-intro-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}
