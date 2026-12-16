import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Scoreboard, type ScoreboardLabels } from '@/components/live/live-score'
import { MomentumBar } from '@/components/live/momentum-bar'
import { Flag } from '@/components/sports/flag'
import { SportIcon } from '@/components/sports/sport-icon'
import { MatchBadges, TeamBadge } from '@/components/sports/team-badge'
import { COUNTRY_CODES } from '@/lib/data/flags'
import { scoreStyle } from '@/lib/data/score-style'
import type { Match } from '@/lib/data/sports'
import { cn } from '@/lib/utils'

export function EventHeader({
  match,
  marketCount,
  context,
  phase,
  labels,
}: {
  match: Match
  marketCount: string
  /** "Sport / Country / League". */
  context: string
  /** Live phase in the sport's own words; empty before kick-off. */
  phase: string
  labels: { back: string; live: string; scoreboard: ScoreboardLabels }
}) {
  const style = scoreStyle(match)

  return (
    <header className="flex flex-col gap-3 rounded-xl bg-surface p-4">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-muted-foreground">
        <Link
          href={`/sports?league=${encodeURIComponent(match.league)}`}
          className="flex min-w-0 items-center gap-1 hover:text-foreground"
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{labels.back}</span>
        </Link>
        <span className="shrink-0">{marketCount}</span>
      </div>

      <p className="flex min-w-0 items-start gap-1.5 text-xs font-semibold text-muted-foreground">
        <SportIcon sportId={match.sport} size={14} className="mt-px shrink-0" />
        <Flag code={COUNTRY_CODES[match.country]} className="mt-0.5" />
        <span className="text-pretty">{context}</span>
      </p>

      <h1 className="sr-only">
        {match.home} vs {match.away}
      </h1>
      <MatchBadges teams={[{ team: match.home }, { team: match.away }]}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <TeamBadge team={match.home} size="lg" />
          <p className="text-pretty break-words text-base font-extrabold leading-tight md:text-xl">{match.home}</p>
        </div>
        <div className="flex flex-col items-center gap-0.5 pt-1 text-center">
          {match.live ? (
            <>
              <span className="text-2xl font-extrabold tabular-nums text-primary md:text-3xl">
                {match.live.score[0]} - {match.live.score[1]}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-destructive">
                <span className="size-1.5 animate-pulse rounded-full bg-destructive" aria-hidden="true" />
                {labels.live}
              </span>
              {phase && <span className="max-w-28 text-balance text-xs font-bold">{phase}</span>}
            </>
          ) : (
            <span className="rounded-md bg-surface-2 px-2.5 py-1 text-xs font-bold">{match.kickoff}</span>
          )}
        </div>
        <div className="flex min-w-0 flex-col items-end gap-2">
          <TeamBadge team={match.away} size="lg" />
          <p className="text-pretty break-words text-right text-base font-extrabold leading-tight md:text-xl">{match.away}</p>
        </div>
      </div>
      </MatchBadges>

      {style !== 'goals' && <Scoreboard match={match} labels={labels.scoreboard} />}
      {match.live && style !== 'sets' && <MomentumBar matchId={match.id} home={match.home} away={match.away} />}
    </header>
  )
}

export function LeagueStrip({ title, matches }: { title: string; matches: Match[] }) {
  if (matches.length === 0) return null
  return (
    <nav aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-sm font-extrabold">{title}</h2>
      <ul className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 lg:mx-0 lg:px-0">
        {matches.map((m) => (
          <li key={m.id} className="shrink-0">
            <Link
              href={`/event/${m.id}`}
              className="flex w-48 flex-col gap-1 rounded-lg bg-surface px-3 py-2 text-xs hover:bg-surface-2"
            >
              <span className={cn('flex items-center gap-1.5 font-bold', m.live ? 'text-destructive' : 'text-muted-foreground')}>
                <SportIcon sportId={m.sport} size={14} className="shrink-0" />
                {m.live ? `${m.live.clock || 'LIVE'} · ${m.live.score[0]}-${m.live.score[1]}` : m.kickoff}
              </span>
              <span className="truncate text-sm font-bold">{m.home}</span>
              <span className="truncate text-sm font-bold">{m.away}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
