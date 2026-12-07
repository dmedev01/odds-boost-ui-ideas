import Link from 'next/link'
import { cn } from '@/lib/utils'

export type LeagueTab = 'overview' | 'predict' | 'results' | 'ranking'

export const LEAGUE_TABS: { id: LeagueTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'predict', label: 'Predict' },
  { id: 'results', label: 'Results' },
  { id: 'ranking', label: 'Ranking' },
]

export const leagueHref = (tab: LeagueTab) => (tab === 'overview' ? '/prediction-league' : `/prediction-league?tab=${tab}`)

export function LeagueTabs({ current }: { current: LeagueTab }) {
  return (
    <nav aria-label="Prediction League sections" className="border-b border-border">
      <ul className="flex">
        {LEAGUE_TABS.map((tab) => {
          const active = tab.id === current
          return (
            <li key={tab.id} className="flex flex-1 md:flex-none">
              <Link
                href={leagueHref(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-11 flex-1 items-center justify-center px-2 text-sm font-extrabold md:px-5',
                  'after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full',
                  active ? 'text-foreground after:bg-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
