import { useEffect, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'

type AnimatedContentProps = PropsWithChildren<{
  distance?: number
  direction?: 'vertical' | 'horizontal'
  reverse?: boolean
  durationMs?: number
  delayMs?: number
  initialOpacity?: number
  scale?: number
  className?: string
}>

export function AnimatedContent({
  children,
  distance = 22,
  direction = 'vertical',
  reverse = false,
  durationMs = 520,
  delayMs = 0,
  initialOpacity = 0,
  scale = 1,
  className = '',
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    return typeof IntersectionObserver === 'undefined'
  })

  useEffect(() => {
    if (visible || typeof IntersectionObserver === 'undefined') return
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])

  const signedDistance = reverse ? -distance : distance
  const hiddenTransform =
    direction === 'horizontal'
      ? `translate3d(${signedDistance}px, 0, 0) scale(${scale})`
      : `translate3d(0, ${signedDistance}px, 0) scale(${scale})`

  return (
    <div
      className={className}
      ref={ref}
      style={{
        opacity: visible ? 1 : initialOpacity,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  )
}
