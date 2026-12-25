import { useEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { ThemeContext } from './ThemeContext'
import {
  applyTheme,
  readThemePalette,
  readThemePreference,
  THEME_PALETTE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './theme'
import type { ThemePalette, ThemePreference } from './theme'

export function ThemeProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState<ThemePreference>(readThemePreference)
  const [palette, setPalette] = useState<ThemePalette>(readThemePalette)

  useEffect(() => {
    applyTheme(preference, palette)

    if (preference !== 'system') {
      return
    }

    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const applySystemTheme = () => applyTheme('system', palette)
    systemTheme.addEventListener('change', applySystemTheme)
    return () => systemTheme.removeEventListener('change', applySystemTheme)
  }, [preference, palette])

  const updatePreference = (nextPreference: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextPreference)
    } catch {
      // The in-memory preference still works if storage is unavailable.
    }
    applyTheme(nextPreference, palette)
    setPreference(nextPreference)
  }

  const updatePalette = (nextPalette: ThemePalette) => {
    try {
      window.localStorage.setItem(THEME_PALETTE_STORAGE_KEY, nextPalette)
    } catch {
      // The in-memory preference still works if storage is unavailable.
    }
    applyTheme(preference, nextPalette)
    setPalette(nextPalette)
  }

  return (
    <ThemeContext.Provider
      value={{
        preference,
        setPreference: updatePreference,
        palette,
        setPalette: updatePalette,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
