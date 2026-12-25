import type { CSSProperties, PropsWithChildren } from 'react'

type StarBorderProps = PropsWithChildren<{
  color?: string
  speed?: string
  className?: string
}>

export function StarBorder({
  children,
  color,
  speed = '5s',
  className = '',
}: StarBorderProps) {
  const style = {
    '--rb-star-speed': speed,
    ...(color ? { '--rb-star-color': color } : {}),
  } as CSSProperties

  return (
    <div className={`rb-star-border ${className}`.trim()} style={style}>
      <span aria-hidden="true" className="rb-star-orbit-bottom" />
      <span aria-hidden="true" className="rb-star-orbit-top" />
      <div className="rb-star-inner">{children}</div>
    </div>
  )
}
