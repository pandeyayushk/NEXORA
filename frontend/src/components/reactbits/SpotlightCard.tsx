import { useRef } from 'react'
import type { CSSProperties, HTMLAttributes, MouseEvent } from 'react'

type SpotlightCardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article'
  spotlightColor?: string
}

export function SpotlightCard({
  as = 'div',
  children,
  className = '',
  spotlightColor,
  onMouseMove,
  style,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const element = cardRef.current
    if (element) {
      const rect = element.getBoundingClientRect()
      element.style.setProperty('--rb-mouse-x', `${event.clientX - rect.left}px`)
      element.style.setProperty('--rb-mouse-y', `${event.clientY - rect.top}px`)
    }
    onMouseMove?.(event)
  }

  const mergedStyle = {
    ...style,
    ...(spotlightColor ? { '--rb-spotlight-color': spotlightColor } : {}),
  } as CSSProperties

  const Tag = as

  return (
    <Tag
      className={`rb-spotlight-card ${className}`.trim()}
      onMouseMove={handleMouseMove}
      ref={cardRef as never}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </Tag>
  )
}
