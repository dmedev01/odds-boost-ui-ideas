import Link from 'next/link'
import { cn } from '@/lib/utils'

export type LeagueTab = 'overview' | 'predict'

const TABS: { id: LeagueTab; label: string; href: string }[] = [
  { id: 'overview', label: 'Overview', href: '/prediction-league' },
  { id: 'predict', label: 'Predict', href: '/prediction-league?tab=predict' },
]

export function LeagueTabs({ current }: { current: LeagueTab }) {
  return (
    <nav aria-label="Prediction League" className="flex gap-1 rounded-xl bg-surface p-1">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? 'page' : undefined}
          className={cn(
            'flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-extrabold',
            tab.id === current ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent',
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
