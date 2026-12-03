import Link from 'next/link'
import { ChevronRight, Flame } from 'lucide-react'
import { OddsButton } from '@/components/betslip/odds-button'
import { MomentumBar } from '@/components/live/momentum-bar'
import { SportIcon } from '@/components/sports/sport-icon'
import { selectionKey } from '@/lib/data/selections'
import { boostFor, type Match } from '@/lib/data/sports'
import { cn } from '@/lib/utils'

type Outcome = '1' | 'X' | '2'

function ShareBar({ pct, lead, label }: { pct: number; lead: boolean; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-1 flex-1 overflow-hidden rounded-full bg-background" aria-hidden="true">
        <span
          className={cn('block h-full rounded-full', lead ? 'bg-primary' : 'bg-muted-foreground/50')}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className={cn('text-xs font-bold tabular-nums', lead ? 'text-foreground' : 'text-muted-foreground')}>
        <span aria-hidden="true">{pct}%</span>
        <span className="sr-only">{label}</span>
      </span>
    </span>
  )
}

export function MatchRow({
  match,
  hot,
  share,
  shareLabel,
}: {
  match: Match
  /** Label for the backend's HOT flag; omit when the match is not hot. */
  hot?: string
  /** Share of bets on each outcome, shown under its price. Hides the totals column. */
  share?: Partial<Record<Outcome, number>>
  shareLabel?: (pct: number, pick: string) => string
}) {
  const picks = (['1', 'X', '2'] as const).filter((p) => match.odds[p] !== undefined)
  const event = `${match.home} vs ${match.away}`
  const eventHref = `/event/${match.id}`
  const leadShare = share ? Math.max(...picks.map((p) => share[p] ?? 0)) : 0

  return (
    <li className="flex flex-col gap-2 border-b border-border px-3 py-3 last:border-0 md:flex-row md:items-center md:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="w-14 shrink-0 text-xs font-bold leading-tight">
          {match.live ? (
            <span className="flex flex-col gap-0.5 text-destructive">
              <span className="flex items-center gap-1">
                <span className="size-1.5 animate-pulse rounded-full bg-destructive" aria-hidden="true" />
                LIVE
              </span>
              <span className="text-foreground">{match.live.clock}</span>
            </span>
          ) : (
            <span className="flex flex-col gap-1">
              <span className="text-muted-foreground">{match.kickoff}</span>
              {hot && (
                <span className="flex items-center gap-0.5 uppercase text-primary">
                  <Flame className="size-3" aria-hidden="true" />
                  {hot}
                </span>
              )}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm font-bold">
          {match.live && (
            <div className="hidden md:block">
              <MomentumBar matchId={match.id} home={match.home} away={match.away} />
            </div>
          )}
          <Link href={eventHref} className="flex flex-col gap-0.5 hover:text-primary">
            <span className="flex justify-between gap-2">
              <span className="truncate">{match.home}</span>
              {match.live && <span className="text-primary">{match.live.score[0]}</span>}
            </span>
            <span className="flex justify-between gap-2">
              <span className="truncate">{match.away}</span>
              {match.live && <span className="text-primary">{match.live.score[1]}</span>}
            </span>
          </Link>
        </div>
        <Link
          href={eventHref}
          aria-label={`All ${match.markets} markets for ${event}`}
          className="flex min-h-10 shrink-0 items-center gap-0.5 rounded-md px-1.5 text-xs font-bold text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          +{match.markets}
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      {match.live && (
        <div className="md:hidden">
          <MomentumBar matchId={match.id} home={match.home} away={match.away} />
        </div>
      )}
      <div className="flex gap-1.5 md:w-[340px]">
        {picks.map((p) => {
          const boost = boostFor(match.id, p)
          const pickName = p === '1' ? match.home : p === '2' ? match.away : 'Draw'
          const pct = share?.[p]
          if (pct !== undefined) {
            return (
              <div key={p} className="flex min-w-0 flex-1 flex-col gap-1.5">
                {boost ? (
                  <OddsButton
                    selectionKey={selectionKey(match.id, 'BOOST', boost.id)}
                    odds={boost.odds}
                    was={boost.was}
                    label={p}
                    ariaLabel={`${event}: ${pickName}, boosted from ${boost.was}`}
                  />
                ) : (
                  <OddsButton
                    selectionKey={selectionKey(match.id, '1X2', p)}
                    odds={match.odds[p]!}
                    label={p}
                    ariaLabel={`${event}: ${pickName}`}
                  />
                )}
                <ShareBar pct={pct} lead={pct === leadShare} label={shareLabel?.(pct, pickName) ?? `${pct}%`} />
              </div>
            )
          }
          return boost ? (
            <OddsButton
              key={p}
              selectionKey={selectionKey(match.id, 'BOOST', boost.id)}
              odds={boost.odds}
              was={boost.was}
              label={p}
              ariaLabel={`${event}: ${pickName}, boosted from ${boost.was}`}
            />
          ) : (
            <OddsButton
              key={p}
              selectionKey={selectionKey(match.id, '1X2', p)}
              odds={match.odds[p]!}
              label={p}
              live={Boolean(match.live)}
              ariaLabel={`${event}: ${pickName}`}
            />
          )
        })}
        {match.ou && !share && (
          <OddsButton
            selectionKey={selectionKey(match.id, 'OU', 'O')}
            odds={match.ou.over}
            label={`O${match.ou.line}`}
            live={Boolean(match.live)}
            ariaLabel={`${event}: Over ${match.ou.line}`}
            className="hidden sm:flex"
          />
        )}
      </div>
    </li>
  )
}

export function MatchList({
  title,
  matches,
  action,
  sportId,
}: {
  title: string
  matches: Match[]
  action?: React.ReactNode
  sportId?: string
}) {
  if (matches.length === 0) return null
  return (
    <section className="overflow-hidden rounded-xl bg-surface" aria-label={title}>
      <header className="flex items-center justify-between bg-surface-2 px-3 py-2.5">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-extrabold">
          {sportId && <SportIcon sportId={sportId} size={16} className="text-muted-foreground" />}
          <span className="truncate">{title}</span>
        </h2>
        {action}
      </header>
      <ul>
        {matches.map((m) => (
          <MatchRow key={m.id} match={m} />
        ))}
      </ul>
    </section>
  )
}
