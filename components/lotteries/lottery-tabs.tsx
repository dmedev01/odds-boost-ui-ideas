import Link from 'next/link'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'games', href: '/lotteries', label: 'Games' },
  { id: 'rewards', href: '/lotteries/rewards', label: 'Jackpots & rewards' },
  { id: 'calendar', href: '/lotteries/calendar', label: 'Calendar' },
  { id: 'results', href: '/lotteries/results', label: 'Results' },
  { id: 'tickets', href: '/lotteries/tickets', label: 'My tickets' },
  { id: 'how-to-play', href: '/lotteries/how-to-play', label: 'How to play' },
] as const

export type LotteryTabId = (typeof TABS)[number]['id']

export function LotteryTabs({ active }: { active: LotteryTabId }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-black">Lottery</h1>
      <nav
        aria-label="Lottery"
        className="-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] lg:mx-0 lg:px-0"
      >
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? 'page' : undefined}
            className={cn(
              'flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-extrabold ring-1 transition-colors',
              tab.id === active
                ? 'bg-primary text-primary-foreground ring-primary'
                : 'bg-surface text-muted-foreground ring-border hover:text-foreground hover:ring-primary',
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
