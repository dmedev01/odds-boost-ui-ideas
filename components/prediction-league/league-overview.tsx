import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { LeagueMatch, LeagueOutcome, LeagueResult } from '@/lib/data/prediction-league'
import { LEAGUE_SUMMARY } from '@/lib/data/prediction-league'
import { cn } from '@/lib/utils'

const pts = (n: number) => n.toLocaleString('en-US')

export function LeagueOverview({ matches, results }: { matches: LeagueMatch[]; results: LeagueResult[] }) {
  const s = LEAGUE_SUMMARY
  const open = matches.filter((m) => !m.closed)
  const questions = open.flatMap((m) => m.questions)
  const answered = questions.filter((q) => q.answer).length

  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Your points" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-muted-foreground">Ready to spend</span>
            <span className="text-3xl font-black leading-tight">
              {pts(s.spendable)} <span className="text-sm font-bold text-muted-foreground">pts</span>
            </span>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className="text-xs font-semibold text-muted-foreground">Waiting for full time</span>
            <span className="text-base font-extrabold">+{pts(s.pending)} pts</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs font-semibold text-muted-foreground">
            <span>{s.tier}</span>
            <span>
              {pts(s.toNextTier)} pts to {s.nextTier}
            </span>
          </div>
          <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-primary" style={{ width: `${s.tierProgress}%` }} />
          </div>
        </div>
      </section>

      <section aria-labelledby="league-today" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="league-today" className="text-base font-extrabold">
            Today
          </h2>
          <span className="text-xs font-semibold text-muted-foreground">Next closes {s.nextClose}</span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {questions.length} open questions across {open.length} matches. You&apos;ve answered {answered}.
        </p>
        <Link
          href="/prediction-league?tab=predict"
          className="flex h-11 items-center justify-center gap-1 rounded-lg bg-primary text-sm font-extrabold text-primary-foreground hover:bg-primary/90"
        >
          Make predictions <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col rounded-xl bg-surface p-4">
          <span className="text-xs font-semibold text-muted-foreground">This week</span>
          <span className="text-lg font-black">#{s.weekRank}</span>
          <span className="text-xs font-bold text-success">Up {s.rankChange} places</span>
        </div>
        <div className="flex flex-col rounded-xl bg-surface p-4">
          <span className="text-xs font-semibold text-muted-foreground">Streak</span>
          <span className="text-lg font-black">{s.streak} correct</span>
          <span className="text-xs font-semibold text-muted-foreground">
            {s.streakTarget - s.streak} more for +{s.streakBonus} pts
          </span>
        </div>
      </div>

      <section aria-labelledby="league-latest" className="flex flex-col gap-1 rounded-xl bg-surface p-4">
        <h2 id="league-latest" className="pb-1 text-base font-extrabold">
          Latest results
        </h2>
        <ul className="flex flex-col">
          {results.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 border-t border-border py-2.5 first:border-t-0">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold">{r.match}</span>
                <span className="text-xs text-muted-foreground">{r.question}</span>
              </div>
              <OutcomeTag outcome={r.outcome} points={r.points} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

const OUTCOME: Record<LeagueOutcome, { label: (p: number) => string; className: string }> = {
  correct: { label: (p) => `Correct +${p}`, className: 'bg-success/15 text-success' },
  wrong: { label: () => 'Wrong 0', className: 'bg-destructive/15 text-destructive' },
  void: { label: () => 'Void', className: 'bg-surface-2 text-muted-foreground' },
  waiting: { label: () => 'Waiting', className: 'bg-surface-2 text-muted-foreground' },
}

function OutcomeTag({ outcome, points }: { outcome: LeagueOutcome; points: number }) {
  const o = OUTCOME[outcome]
  return (
    <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold', o.className)}>{o.label(points)}</span>
  )
}
