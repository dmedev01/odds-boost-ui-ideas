import type { LeagueResult } from '@/lib/data/prediction-league'
import { OutcomeTag } from '@/components/prediction-league/outcome-tag'

export function LeagueResults({ results }: { results: LeagueResult[] }) {
  if (results.length === 0) {
    return (
      <p className="rounded-xl bg-surface p-6 text-center text-sm text-muted-foreground">
        No results yet. Your answers are marked here after full time.
      </p>
    )
  }

  const settled = results.filter((r) => r.outcome === 'correct' || r.outcome === 'wrong')
  const correct = settled.filter((r) => r.outcome === 'correct').length
  const earned = results.reduce((sum, r) => sum + (r.outcome === 'correct' ? r.points : 0), 0)
  const byMatch = Map.groupBy(results, (r) => r.match)

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-3 gap-2 rounded-xl bg-surface p-4 text-center">
        <Stat label="Correct" value={`${correct}/${settled.length}`} />
        <Stat label="Accuracy" value={settled.length ? `${Math.round((correct / settled.length) * 100)}%` : '–'} />
        <Stat label="Points won" value={`+${earned}`} />
      </dl>

      {[...byMatch].map(([match, rows]) => (
        <section key={match} aria-label={match} className="flex flex-col rounded-xl bg-surface px-4 py-3">
          <h2 className="pb-1 text-sm font-extrabold">{match}</h2>
          <ul className="flex flex-col">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 border-t border-border py-2.5">
                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-semibold">{r.question}</span>
                  {r.answer && <span className="text-xs text-muted-foreground">You said {r.answer}</span>}
                </div>
                <OutcomeTag outcome={r.outcome} points={r.points} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse gap-0.5">
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-lg font-black tabular-nums">{value}</dd>
    </div>
  )
}
