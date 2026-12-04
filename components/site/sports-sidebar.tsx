import Link from 'next/link'
import { LayoutGrid, Target, Trophy } from 'lucide-react'
import { BoltIcon } from '@/components/site/bolt-icon'
import { NewBadge } from '@/components/site/new-badge'
import { MAJOR_TOURNAMENTS, MATCHES, SPORTS } from '@/lib/data/sports'
import { SportIcon } from '@/components/sports/sport-icon'
import { isHrefEnabled, isProductEnabled } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const LEAGUES_WITH_MATCHES = new Set(MATCHES.map((m) => m.league))
const TOP_LEAGUES = [...new Set(MAJOR_TOURNAMENTS)].filter((l) => LEAGUES_WITH_MATCHES.has(l)).slice(0, 10)
const RAIL_SPORTS = SPORTS.slice(0, 8)

function RailLink({
  href,
  label,
  className,
  children,
}: {
  href: string
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        'group relative flex size-10 items-center justify-center rounded-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring',
        className,
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs font-bold text-popover-foreground opacity-0 shadow-lg ring-1 ring-border transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </Link>
  )
}

export function SportsRail({ className }: { className?: string }) {
  return (
    <aside className={cn('relative z-20 flex flex-col', className)} aria-label="Sports menu">
      <div className="sticky top-[116px] flex flex-col items-center gap-2">
        <div className="flex flex-col items-center gap-1 rounded-xl bg-surface p-2">
          <RailLink href="/boosts" label="Odds Boosts" className="bg-boost/15 text-boost hover:bg-boost/25">
            <BoltIcon className="size-4" aria-hidden="true" />
          </RailLink>
          {isProductEnabled('jackpot') && (
            <RailLink href="/jackpot" label="Mega Jackpot">
              <Trophy className="size-4 text-primary" aria-hidden="true" />
            </RailLink>
          )}
          {isHrefEnabled('/prediction-league') && (
            <RailLink href="/prediction-league" label="Prediction League">
              <Target className="size-4 text-primary" aria-hidden="true" />
            </RailLink>
          )}
        </div>

        <nav aria-label="Sports" className="rounded-xl bg-surface p-2">
          <ul className="flex flex-col items-center gap-1">
            {RAIL_SPORTS.map((sport) => (
              <li key={sport.id}>
                <RailLink href={`/sports?sport=${sport.id}`} label={sport.name}>
                  <SportIcon sportId={sport.id} size={18} />
                </RailLink>
              </li>
            ))}
            <li>
              <RailLink href="/sports" label="All sports" className="text-muted-foreground">
                <LayoutGrid className="size-4" aria-hidden="true" />
              </RailLink>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  )
}

export function SportsSidebar({ className }: { className?: string }) {
  return (
    <aside className={cn('flex flex-col gap-4', className)} aria-label="Sports menu">
      <div className="sticky top-[116px] flex flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-xl bg-surface p-2">
          <Link
            href="/boosts"
            className="flex items-center gap-2 rounded-lg bg-boost/15 px-3 py-2 text-sm font-extrabold text-boost hover:bg-boost/25"
          >
            <BoltIcon className="size-4" aria-hidden="true" />
            Odds Boosts
          </Link>
          {isProductEnabled('jackpot') && (
            <Link href="/jackpot" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold hover:bg-accent">
              <Trophy className="size-4 text-primary" aria-hidden="true" />
              Mega Jackpot
            </Link>
          )}
          {isHrefEnabled('/prediction-league') && (
            <Link
              href="/prediction-league"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold hover:bg-accent"
            >
              <Target className="size-4 text-primary" aria-hidden="true" />
              Prediction League
              <NewBadge className="ml-auto" />
            </Link>
          )}
        </div>

        <nav aria-label="Sports" className="rounded-xl bg-surface p-2">
          <h2 className="px-3 pb-1 pt-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">Sports</h2>
          <ul className="flex flex-col">
            {SPORTS.map((sport) => (
              <li key={sport.id}>
                <Link
                  href={`/sports?sport=${sport.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-bold hover:bg-accent"
                >
                  <SportIcon sportId={sport.id} size={18} />
                  <span className="flex-1 truncate">{sport.name}</span>
                  <span className="text-xs text-muted-foreground">{sport.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Top leagues" className="rounded-xl bg-surface p-2">
          <h2 className="px-3 pb-1 pt-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            Top leagues
          </h2>
          <ul className="flex flex-col">
            {TOP_LEAGUES.map((league) => (
              <li key={league}>
                <Link
                  href={`/sports?league=${encodeURIComponent(league)}`}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-foreground/90 hover:bg-accent"
                >
                  {league}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  )
}
