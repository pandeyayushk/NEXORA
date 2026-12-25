import { BlurText } from '@/components/reactbits/BlurText'
import { ShinyText } from '@/components/reactbits/ShinyText'

type PageHeaderProps = {
  title: string
  description: string
  headingId?: string
}

export function PageHeader({ title, description, headingId }: PageHeaderProps) {
  return (
    <header className="mb-8 sm:mb-10">
      <p className="eyebrow mb-3">
        <ShinyText text="NEXORA / WORKSPACE" />
      </p>
      <h1 className="text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl" id={headingId}>
        <BlurText delayMs={35} text={title} />
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        {description}
      </p>
    </header>
  )
}
