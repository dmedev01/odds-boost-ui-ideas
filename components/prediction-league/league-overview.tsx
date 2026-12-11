import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { LeagueMatch, LeagueResult } from '@/lib/data/prediction-league'
import { LEAGUE_REWARDS, LEAGUE_SUMMARY } from '@/lib/data/prediction-league'
import { leagueHref } from '@/components/prediction-league/league-tabs'
import { LeagueRewards } from '@/components/prediction-league/league-rewards'
import { LeagueSignInCard } from '@/components/prediction-league/league-sign-in'
import { OutcomeTag } from '@/components/prediction-league/outcome-tag'

const pts = (n: number) => n.toLocaleString('fr-FR')

export function LeagueOverview({
  matches,
  results,
  signedIn,
}: {
  matches: LeagueMatch[]
  results: LeagueResult[]
  signedIn: boolean
}) {
  const s = LEAGUE_SUMMARY
  const open = matches.filter((m) => !m.closed)
  const questions = open.flatMap((m) => m.questions)
  const unanswered = signedIn ? questions.filter((q) => !q.answer).length : questions.length

  if (!signedIn) {
    return (
      <div className="flex flex-col gap-3">
        <LeagueSignInCard
          title="Predict for free, win free bets"
          body="Answer questions on today's matches. Every correct answer earns points you can swap for free bets. Log in or join to start playing."
        />
        <section aria-labelledby="league-today" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="league-today" className="text-base font-extrabold">
              Today
            </h2>
            {open.length > 0 && (
              <span className="text-xs font-semibold text-muted-foreground">Next closes {s.nextClose}</span>
            )}
          </div>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            {open.length === 0
              ? 'No open questions right now. New ones arrive before the next matches.'
              : `${questions.length} questions open across ${open.length} matches.`}
          </p>
          {open.length > 0 && (
            <Link
              href={leagueHref('predict')}
              className="flex h-11 items-center justify-center gap-1 rounded-lg bg-surface-2 text-sm font-extrabold hover:bg-surface-2/80"
            >
              See the questions
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </section>
        <Link
          href={leagueHref('ranking')}
          className="flex items-center justify-between gap-3 rounded-xl bg-surface p-4 ring-1 ring-transparent hover:ring-border"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-base font-extrabold">Leaderboard</span>
            <span className="text-xs font-semibold text-muted-foreground">See who&apos;s leading this week</span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Your points" className="flex flex-col gap-4 rounded-xl bg-brand p-4 text-on-brand md:p-5">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-semibold opacity-80">Ready to spend</span>
            <span className="text-4xl font-black leading-tight tabular-nums">
              {pts(s.spendable)} <span className="text-base font-bold opacity-80">pts</span>
            </span>
          </div>
          {s.pending > 0 && (
            <div className="flex flex-col items-end text-right">
              <span className="text-xs font-semibold opacity-80">Waiting for full time</span>
              <span className="text-sm font-extrabold tabular-nums">+{pts(s.pending)} pts</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span>{s.tier}</span>
            <span className="opacity-80">
              {pts(s.toNextTier)} pts to {s.nextTier}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progress to ${s.nextTier}`}
            aria-valuenow={s.tierProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-on-brand/20"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${s.tierProgress}%` }} />
          </div>
        </div>
      </section>

      <section aria-labelledby="league-today" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="league-today" className="text-base font-extrabold">
            Today
          </h2>
          {open.length > 0 && (
            <span className="text-xs font-semibold text-muted-foreground">Next closes {s.nextClose}</span>
          )}
        </div>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          {open.length === 0
            ? 'No open questions right now. New ones arrive before the next matches.'
            : unanswered === 0
              ? `You've answered all ${questions.length} questions. You can change them until kickoff.`
              : `${unanswered} of ${questions.length} questions still to answer, across ${open.length} matches.`}
        </p>
        {open.length > 0 && (
          <Link
            href={leagueHref('predict')}
            className="flex h-11 items-center justify-center gap-1 rounded-lg bg-primary text-sm font-extrabold text-primary-foreground hover:bg-primary/90"
          >
            {unanswered > 0 ? 'Make predictions' : 'Review my predictions'}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href={leagueHref('ranking')}
          className="flex flex-col gap-0.5 rounded-xl bg-surface p-4 ring-1 ring-transparent hover:ring-border"
        >
          <span className="text-xs font-semibold text-muted-foreground">Rank this week</span>
          <span className="text-lg font-black tabular-nums">
            {s.weekRank ? `#${pts(s.weekRank)}` : 'Not ranked yet'}
          </span>
          {s.rankChange > 0 && <span className="text-xs font-bold text-success">Up {s.rankChange} places</span>}
        </Link>
        <div className="flex flex-col gap-0.5 rounded-xl bg-surface p-4">
          <span className="text-xs font-semibold text-muted-foreground">Streak</span>
          <span className="text-lg font-black">{s.streak} correct</span>
          <span className="text-xs font-semibold text-muted-foreground">
            {s.streakTarget - s.streak} more for +{s.streakBonus} pts
          </span>
        </div>
      </div>

      <LeagueRewards spendable={s.spendable} swapsLeft={LEAGUE_REWARDS.swapsLeftToday} items={LEAGUE_REWARDS.items} />

      <section aria-labelledby="league-latest" className="flex flex-col rounded-xl bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3 pb-1">
          <h2 id="league-latest" className="text-base font-extrabold">
            Latest results
          </h2>
          <Link href={leagueHref('results')} className="text-xs font-extrabold text-primary hover:underline">
            See all
          </Link>
        </div>
        {results.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">Your results show here after full time.</p>
        ) : (
          <ul className="flex flex-col">
            {results.slice(0, 3).map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 border-t border-border py-2.5 first:border-t-0"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-bold">{r.match}</span>
                  <span className="truncate text-xs text-muted-foreground">{r.question}</span>
                </div>
                <OutcomeTag outcome={r.outcome} points={r.points} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
