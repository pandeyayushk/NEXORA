import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { LaptopMinimal, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/useTheme'
import type { ThemePreference } from '@/app/theme'

const themes: {
  value: ThemePreference
  label: string
  Icon: typeof Sun
}[] = [
  { value: 'light', label: 'Light theme', Icon: Sun },
  { value: 'dark', label: 'Dark theme', Icon: Moon },
  { value: 'system', label: 'Use system theme', Icon: LaptopMinimal },
]

export function ThemeToggle() {
  const { preference, setPreference } = useTheme()

  return (
    <div className="theme-control">
      <span className="theme-control-label">Appearance</span>
      <ToggleGroup.Root
        aria-label="Color theme preference"
        className="theme-toggle"
        type="single"
        value={preference}
        onValueChange={(value) => {
          if (value === 'light' || value === 'dark' || value === 'system') {
            setPreference(value)
          }
        }}
      >
        {themes.map(({ value, label, Icon }) => (
          <ToggleGroup.Item
            aria-label={label}
            className="theme-toggle-item"
            key={value}
            title={label}
            value={value}
          >
            <Icon aria-hidden="true" />
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  )
}
