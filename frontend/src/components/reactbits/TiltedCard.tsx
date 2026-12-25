import { useRef, useState } from 'react'
import type { MouseEvent, PropsWithChildren } from 'react'

type TiltedCardProps = PropsWithChildren<{
  rotateAmplitude?: number
  scaleOnHover?: number
  className?: string
  disabled?: boolean
}>

export function TiltedCard({
  children,
  rotateAmplitude = 6,
  scaleOnHover = 1.015,
  className = '',
  disabled = false,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)')
  const [active, setActive] = useState(false)

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const element = cardRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const offsetX = (event.clientX - rect.left) / rect.width - 0.5
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5
    const rotateX = (-offsetY * rotateAmplitude * 2).toFixed(2)
    const rotateY = (offsetX * rotateAmplitude * 2).toFixed(2)

    setActive(true)
    setTransform(
      `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, ${scaleOnHover})`,
    )
  }

  const handleMouseLeave = () => {
    setActive(false)
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)')
  }

  return (
    <div
      className={`rb-tilted-card ${className}`.trim()}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      ref={cardRef}
      style={{
        transform,
        transition: active
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  )
}
