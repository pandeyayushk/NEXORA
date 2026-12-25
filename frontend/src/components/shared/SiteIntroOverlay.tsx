import { useEffect, useState } from 'react'

type IntroPhase = 'writing' | 'focus-o' | 'portal' | 'done'

const INTRO_WORD = 'NEXORA'

export function SiteIntroOverlay() {
  const [phase, setPhase] = useState<IntroPhase>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'done'
      : 'writing',
  )
  const [visibleChars, setVisibleChars] = useState(0)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const timers: number[] = []

    for (let index = 1; index <= INTRO_WORD.length; index += 1) {
      timers.push(window.setTimeout(() => {
        setVisibleChars(index)
      }, 90 + (index - 1) * 125))
    }

    timers.push(window.setTimeout(() => setPhase('focus-o'), 1020))
    timers.push(window.setTimeout(() => setPhase('portal'), 1500))
    timers.push(window.setTimeout(() => setPhase('done'), 2180))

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
      <span className={`site-intro-underline${visibleChars >= INTRO_WORD.length && phase === 'writing' ? ' is-drawn' : ''}`} />
    </div>
  )
}
