import { createContext } from 'react'
import type { ThemePalette, ThemePreference } from './theme'

export type ThemeContextValue = {
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
  palette: ThemePalette
  setPalette: (palette: ThemePalette) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
