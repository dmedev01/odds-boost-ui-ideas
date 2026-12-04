import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import { cookies } from 'next/headers'
import { THEME_COLORS, THEME_COOKIE, parseTheme } from '@/lib/theme'
import { AppSplash } from '@/components/splash/app-splash'
import { getLocale } from '@/lib/i18n/server'
import './globals.css'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' })

export const metadata: Metadata = {
  title: {
    default: 'WandaBet – Sports betting, Jackpot, Hippique, Virtuals & Lotteries',
    template: '%s · WandaBet',
  },
  description:
    'Bet on football, basketball and tennis with daily boosted odds, play the 15-match Mega Jackpot, PMU-style horse racing, Eurovirtual crash games and lotteries.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/app-icon/apple',
  },
  appleWebApp: { capable: true, title: 'WandaBet', statusBarStyle: 'black' },
}

async function getTheme() {
  const cookieStore = await cookies()
  return parseTheme(cookieStore.get(THEME_COOKIE)?.value)
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme()
  return {
    colorScheme: theme ?? 'dark light',
    themeColor: theme
      ? THEME_COLORS[theme]
      : [
          { media: '(prefers-color-scheme: light)', color: THEME_COLORS.light },
          { media: '(prefers-color-scheme: dark)', color: THEME_COLORS.dark },
        ],
    width: 'device-width',
    initialScale: 1,
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()])
  return (
    <html lang={locale} data-theme={theme ?? undefined} className={`${nunito.variable} bg-background`}>
      <body className="antialiased">
        <AppSplash />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
