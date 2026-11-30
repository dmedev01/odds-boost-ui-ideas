'use client'

import { Moon, Sun } from 'lucide-react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { THEME_COOKIE, THEME_COLORS, type Theme } from '@/lib/theme'

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme
  if (chosen === 'light' || chosen === 'dark') return chosen
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function ThemeToggle() {
  const { t } = useI18n()

  function toggle() {
    const next: Theme = currentTheme() === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.content = THEME_COLORS[next]
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
    >
      <Moon className="size-4 light:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 light:block" aria-hidden="true" />
      <span className="sr-only light:hidden">{t('header.themeLight')}</span>
      <span className="sr-only hidden light:inline">{t('header.themeDark')}</span>
    </button>
  )
}
