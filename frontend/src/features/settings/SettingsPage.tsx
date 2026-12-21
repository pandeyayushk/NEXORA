import { LaptopMinimal, Moon, Sun } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { PageHeader } from '@/components/shared/PageHeader'

const appearanceOptions = [
  {
    label: 'Light',
    description: 'A bright canvas for daytime work.',
    Icon: Sun,
  },
  {
    label: 'Dark',
    description: 'A softer view in low-light spaces.',
    Icon: Moon,
  },
  {
    label: 'System',
    description: 'Follow your device appearance.',
    Icon: LaptopMinimal,
  },
]

export function SettingsPage() {
  return (
    <section aria-labelledby="settings-heading">
      <PageHeader
        headingId="settings-heading"
        title="Settings"
        description="Make NEXORA feel comfortable in your everyday workflow."
      />

      <section
        aria-labelledby="appearance-heading"
        className="max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground" id="appearance-heading">
              Appearance
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-muted-foreground">
              Choose how NEXORA looks on this device. Your choice is saved for
              your next visit.
            </p>
          </div>
          <ThemeToggle />
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {appearanceOptions.map(({ label, description, Icon }) => (
            <li
              className="rounded-xl border border-border bg-background p-4"
              key={label}
            >
              <span className="grid size-9 place-items-center rounded-lg bg-surface-elevated text-muted-foreground">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="mt-4 text-sm font-medium text-foreground">{label}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
