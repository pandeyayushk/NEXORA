export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = Exclude<ThemePreference, 'system'>
export type ThemePalette = 'violet' | 'coral' | 'ocean' | 'mint' | 'citrus' | 'berry'

export type ThemePaletteOption = {
  id: ThemePalette
  name: string
  description: string
  swatches: [string, string, string]
}

export const THEME_PALETTES: ThemePaletteOption[] = [
  {
    id: 'violet',
    name: 'Violet Bloom',
    description: 'Crisp lavender wash with vibrant electric violet accents.',
    swatches: ['#7C3AED', '#A78BFA', '#EFEAFF'],
  },
  {
    id: 'coral',
    name: 'Coral Sunrise',
    description: 'Warm peach sunlight paired with punchy coral tangerine.',
    swatches: ['#D94126', '#FF8A65', '#FFEAE3'],
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    description: 'Bright sky-aqua canvas with refreshing coastal azure.',
    swatches: ['#0284C7', '#22D3EE', '#DFF2FE'],
  },
  {
    id: 'mint',
    name: 'Mint Meadow',
    description: 'Fresh spring mint greens that feel calm and uplifting.',
    swatches: ['#059669', '#2DD4BF', '#DCF8E9'],
  },
  {
    id: 'citrus',
    name: 'Sunny Citrus',
    description: 'Sunlit golden cream with lively amber and marigold.',
    swatches: ['#C85A08', '#FBBF24', '#FEF1C7'],
  },
  {
    id: 'berry',
    name: 'Berry Pop',
    description: 'Playful blossom pink with bold raspberry highlights.',
    swatches: ['#DB2777', '#FB7185', '#FCE2EF'],
  },
]

export const THEME_STORAGE_KEY = 'nexora-theme'
export const THEME_PALETTE_STORAGE_KEY = 'nexora-palette'

export function isThemePalette(value: string | null): value is ThemePalette {
  return (
    value === 'violet' ||
    value === 'coral' ||
    value === 'ocean' ||
    value === 'mint' ||
    value === 'citrus' ||
    value === 'berry'
  )
}

export function readThemePreference(): ThemePreference {
  try {
    const storedPreference = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (
      storedPreference === 'light' ||
      storedPreference === 'dark' ||
      storedPreference === 'system'
    ) {
      return storedPreference
    }
  } catch {
    // Storage may be unavailable in browser privacy modes.
  }

  return 'system'
}

export function readThemePalette(): ThemePalette {
  try {
    const storedPalette = window.localStorage.getItem(THEME_PALETTE_STORAGE_KEY)
    if (isThemePalette(storedPalette)) {
      return storedPalette
    }
  } catch {
    // Storage may be unavailable in browser privacy modes.
  }

  return 'violet'
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference !== 'system') {
    return preference
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function applyTheme(preference: ThemePreference, palette: ThemePalette = 'violet') {
  const theme = resolveTheme(preference)
  const root = document.documentElement
  root.dataset.theme = theme
  root.dataset.palette = palette
  root.style.colorScheme = theme

  const themeColor = getComputedStyle(root).getPropertyValue('--background').trim()
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
    'content',
    themeColor,
  )
}
