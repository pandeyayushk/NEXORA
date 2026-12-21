import { useEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { ThemeContext } from './ThemeContext'
import { applyTheme, readThemePreference, THEME_STORAGE_KEY } from './theme'
import type { ThemePreference } from './theme'

export function ThemeProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState<ThemePreference>(readThemePreference)

  useEffect(() => {
    applyTheme(preference)

    if (preference !== 'system') {
      return
    }

    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const applySystemTheme = () => applyTheme('system')
    systemTheme.addEventListener('change', applySystemTheme)
    return () => systemTheme.removeEventListener('change', applySystemTheme)
  }, [preference])

  const updatePreference = (nextPreference: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextPreference)
    } catch {
      // The in-memory preference still works if storage is unavailable.
    }
    applyTheme(nextPreference)
    setPreference(nextPreference)
  }

  return (
    <ThemeContext.Provider value={{ preference, setPreference: updatePreference }}>
      {children}
    </ThemeContext.Provider>
  )
}
