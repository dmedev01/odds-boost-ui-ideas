export type Theme = 'light' | 'dark'

/** Absent cookie means "follow the phone's setting". */
export const THEME_COOKIE = 'wb_theme'

export const THEME_COLORS: Record<Theme, string> = {
  dark: '#14112f',
  light: '#f5f4fb',
}

export function parseTheme(value: string | undefined): Theme | null {
  return value === 'light' || value === 'dark' ? value : null
}
