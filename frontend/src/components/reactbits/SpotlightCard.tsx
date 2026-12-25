import { useRef } from 'react'
import type { CSSProperties, MouseEvent, PropsWithChildren } from 'react'

type SpotlightCardProps = PropsWithChildren<{
  className?: string
  spotlightColor?: string
}>

export function SpotlightCard({
  children,
  className = '',
  spotlightColor,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const element = cardRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    element.style.setProperty('--rb-mouse-x', `${event.clientX - rect.left}px`)
    element.style.setProperty('--rb-mouse-y', `${event.clientY - rect.top}px`)
  }

  const customStyle = spotlightColor
    ? ({ '--rb-spotlight-color': spotlightColor } as CSSProperties)
    : undefined

  return (
    <div
      className={`rb-spotlight-card ${className}`.trim()}
      onMouseMove={handleMouseMove}
      ref={cardRef}
      style={customStyle}
    >
      {children}
    </div>
  )
}
