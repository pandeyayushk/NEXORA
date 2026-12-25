type ShinyTextProps = {
  text: string
  className?: string
  disabled?: boolean
}

export function ShinyText({ text, className = '', disabled = false }: ShinyTextProps) {
  return (
    <span className={`rb-shiny-text${disabled ? ' is-disabled' : ''} ${className}`.trim()}>
      {text}
    </span>
  )
}
