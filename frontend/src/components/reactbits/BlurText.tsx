import { useEffect, useRef, useState } from 'react'

type BlurTextProps = {
  text: string
  delayMs?: number
  startDelayMs?: number
  className?: string
}

export function BlurText({
  text,
  delayMs = 45,
  startDelayMs = 0,
  className = '',
}: BlurTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const [inView, setInView] = useState(() => {
    if (typeof window === 'undefined') return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    return typeof IntersectionObserver === 'undefined'
  })

  useEffect(() => {
    if (inView || typeof IntersectionObserver === 'undefined') return
    const element = containerRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [inView])

  const words = text.split(' ')

  return (
    <span aria-label={text} className={`rb-blur-text ${className}`.trim()} ref={containerRef}>
      {words.map((word, index) => (
        <span
          aria-hidden="true"
          className={`rb-blur-word${inView ? ' is-visible' : ''}`}
          key={`${word}-${index}`}
          style={{
            transitionDelay: `${startDelayMs + index * delayMs}ms`,
          }}
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  )
}
