'use client'

import { useState } from 'react'
import {
  LEAGUE_DIVISION,
  LEAGUE_RANKING,
  LEAGUE_TIERS,
  type LeaguePeriod,
  type LeagueRankRow,
} from '@/lib/data/prediction-league'
import { cn } from '@/lib/utils'
import { LeagueSignInCard } from './league-sign-in'

const pts = (n: number) => n.toLocaleString('fr-FR')

const PERIODS: { id: LeaguePeriod; label: string }[] = [
  { id: 'day', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'season', label: 'Season' },
]

type View = 'leaderboard' | 'division'

export function LeagueRanking({ signedIn }: { signedIn: boolean }) {
  const [view, setView] = useState<View>('leaderboard')
  const [period, setPeriod] = useState<LeaguePeriod>('week')

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="Ranking view" className="grid grid-cols-2 gap-1 rounded-lg bg-surface p-1">
        {(['leaderboard', 'division'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={cn(
              'h-9 rounded-md text-sm font-extrabold',
              view === v ? 'bg-surface-2 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {v === 'leaderboard' ? 'Leaderboard' : 'My division'}
          </button>
        ))}
      </div>

      {view === 'leaderboard' ? (
        <Leaderboard period={period} onPeriod={setPeriod} signedIn={signedIn} />
      ) : signedIn ? (
        <Division />
      ) : (
        <LeagueSignInCard
          title="Log in to see your division"
          body="Season points move you up from Bronze to Legend. Log in to see where you stand."
          next="/prediction-league?tab=ranking"
          tone="surface"
        />
      )}
    </div>
  )
}

function Leaderboard({
  period,
  onPeriod,
  signedIn,
}: {
  period: LeaguePeriod
  onPeriod: (p: LeaguePeriod) => void
  signedIn: boolean
}) {
  const source = LEAGUE_RANKING[period]
  const board = signedIn
    ? source
    : { ...source, you: undefined, rows: source.rows.map((row) => ({ ...row, you: false })) }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1" role="group" aria-label="Period">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={period === p.id}
              onClick={() => onPeriod(p.id)}
              className={cn(
                'h-8 rounded-full px-3 text-xs font-extrabold ring-1',
                period === p.id
                  ? 'bg-foreground text-background ring-foreground'
                  : 'text-muted-foreground ring-border hover:text-foreground',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-1 text-xs font-semibold text-muted-foreground">{board.resets}</p>

      {board.rows.length === 0 ? (
        <p className="rounded-xl bg-surface p-6 text-center text-sm text-muted-foreground">
          No ranking yet for this period. Points from today&apos;s matches count once they finish.
        </p>
      ) : (
        <ol className="flex flex-col overflow-hidden rounded-xl bg-surface">
          <li
            aria-hidden="true"
            className="flex items-center gap-3 px-4 py-2 text-xs font-bold uppercase tracking-wide text-muted-foreground"
          >
            <span className="w-10">Rank</span>
            <span className="flex-1">Player</span>
            <span className="w-16 text-right">Points</span>
          </li>
          {board.rows.map((row) => (
            <RankRow key={row.rank} row={row} />
          ))}
          {board.you && board.you.rank > board.rows.length && (
            <>
              <li aria-hidden="true" className="border-t border-border px-4 py-1 text-center text-xs text-muted-foreground">
                ···
              </li>
              <RankRow row={board.you} />
            </>
          )}
        </ol>
      )}

      {signedIn && board.rows.length > 0 && !board.you && (
        <p className="text-sm text-muted-foreground">You have no points in this period yet.</p>
      )}

      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
        Ties: more correct predictions rank higher, then whoever reached the total first. Only players with points are
        ranked.
      </p>
    </>
  )
}

function RankRow({ row }: { row: LeagueRankRow }) {
  return (
    <li
      className={cn(
        'flex items-center gap-3 border-t border-border px-4 py-3',
        row.you && 'bg-primary/10 font-extrabold',
      )}
      aria-current={row.you ? 'true' : undefined}
    >
      <span className="w-10 text-sm font-black tabular-nums">#{pts(row.rank)}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-bold">{row.name}</span>
        <span className="text-xs font-normal text-muted-foreground">{row.correct} correct</span>
      </span>
      <span className="w-16 text-right text-sm font-extrabold tabular-nums">{pts(row.points)}</span>
    </li>
  )
}

function Division() {
  const d = LEAGUE_DIVISION
  const currentIndex = LEAGUE_TIERS.findLastIndex((t) => d.seasonPoints >= t.from)
  const next = LEAGUE_TIERS[currentIndex + 1]
  const accuracy = d.predictions ? Math.round((d.correct / d.predictions) * 100) : 0

  return (
    <>
      <section aria-labelledby="division-tiers" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="division-tiers" className="text-base font-extrabold">
            {LEAGUE_TIERS[currentIndex].name} division
          </h2>
          <span className="text-sm font-extrabold tabular-nums">{pts(d.seasonPoints)} season pts</span>
        </div>
        <ol className="flex flex-col">
          {[...LEAGUE_TIERS].reverse().map((tier) => {
            const i = LEAGUE_TIERS.indexOf(tier)
            const reached = i <= currentIndex
            const current = i === currentIndex
            return (
              <li
                key={tier.name}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'flex items-center justify-between gap-3 border-t border-border py-2.5 first:border-t-0',
                  !reached && 'text-muted-foreground',
                )}
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span
                    aria-hidden="true"
                    className={cn('size-2.5 rounded-full', reached ? 'bg-primary' : 'bg-surface-2 ring-1 ring-border')}
                  />
                  {tier.name}
                  {current && (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-extrabold text-primary">
                      You
                    </span>
                  )}
                </span>
                <span className="text-xs font-semibold tabular-nums">from {pts(tier.from)} pts</span>
              </li>
            )
          })}
        </ol>
        {next && (
          <p className="text-sm font-semibold">
            {pts(next.from - d.seasonPoints)} more points to reach {next.name}.
          </p>
        )}
      </section>

      <section aria-labelledby="division-stats" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
        <h2 id="division-stats" className="text-base font-extrabold">
          This season
        </h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Predictions" value={String(d.predictions)} />
          <Stat label="Correct" value={String(d.correct)} />
          <Stat label="Accuracy" value={`${accuracy}%`} />
        </dl>
        <p className="text-sm text-muted-foreground">
          Best competition: <span className="font-bold text-foreground">{d.bestCompetition.name}</span> (
          {pts(d.bestCompetition.points)} pts)
        </p>
      </section>
    </>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse gap-0.5 rounded-lg bg-surface-2 py-2">
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-lg font-black tabular-nums">{value}</dd>
    </div>
  )
}
