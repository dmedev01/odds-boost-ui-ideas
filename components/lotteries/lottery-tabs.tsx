import Link from 'next/link'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'games', href: '/lotteries', label: 'Games' },
  { id: 'tickets', href: '/lotteries/tickets', label: 'My tickets' },
  { id: 'results', href: '/lotteries/results', label: 'Results' },
] as const

export function LotteryTabs({ active }: { active: (typeof TABS)[number]['id'] }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-black">Lotteries</h1>
      <nav aria-label="Lotteries" className="flex gap-1 overflow-x-auto rounded-xl bg-surface p-1 ring-1 ring-border">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? 'page' : undefined}
            className={cn(
              'flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm font-extrabold transition-colors',
              tab.id === active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
