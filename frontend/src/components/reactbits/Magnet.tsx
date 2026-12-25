import { useEffect, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'

type MagnetProps = PropsWithChildren<{
  padding?: number
  disabled?: boolean
  magnetStrength?: number
  wrapperClassName?: string
  innerClassName?: string
}>

export function Magnet({
  children,
  padding = 48,
  disabled = false,
  magnetStrength = 5,
  wrapperClassName = '',
  innerClassName = '',
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const handleMouseMove = (event: MouseEvent) => {
      const element = wrapperRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const distX = Math.abs(centerX - event.clientX)
      const distY = Math.abs(centerY - event.clientY)

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        setActive(true)
        setOffset({
          x: (event.clientX - centerX) / magnetStrength,
          y: (event.clientY - centerY) / magnetStrength,
        })
      } else {
        setActive(false)
        setOffset({ x: 0, y: 0 })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [disabled, magnetStrength, padding])

  return (
    <div
      className={`inline-block ${wrapperClassName}`.trim()}
      ref={wrapperRef}
      style={{ position: 'relative' }}
    >
      <div
        className={innerClassName}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: active
            ? 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  )
}
