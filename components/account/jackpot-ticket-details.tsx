import { Check, ChevronDown, Minus, X } from 'lucide-react'
import { JACKPOT, type JackpotPick, type JackpotRowStatus, type JackpotTicketRow } from '@/lib/data/jackpot'
import { cn } from '@/lib/utils'

const PICKS: JackpotPick[] = ['1', 'X', '2']

const STATUS_TEXT: Record<JackpotRowStatus, string> = {
  correct: 'Correct',
  wrong: 'Wrong',
  pending: 'Not played yet',
  cancelled: 'Match cancelled',
}

const DOT: Record<JackpotRowStatus, string> = {
  correct: 'bg-success',
  wrong: 'bg-destructive',
  pending: 'bg-muted-foreground/40',
  cancelled: 'bg-muted-foreground/40 ring-1 ring-inset ring-muted-foreground',
}

function summaryText(rows: JackpotTicketRow[]) {
  const count = (s: JackpotRowStatus) => rows.filter((r) => r.status === s).length
  const correct = count('correct')
  const wrong = count('wrong')
  const pending = count('pending')
  const cancelled = count('cancelled')
  if (correct + wrong + cancelled === 0) return `${rows.length} matches · none played yet`
  const parts = [`${correct} correct`, `${wrong} wrong`]
  if (pending) parts.push(`${pending} to play`)
  if (cancelled) parts.push(`${cancelled} cancelled`)
  return parts.join(' · ')
}

export function JackpotTicketDetails({ rows }: { rows: JackpotTicketRow[] }) {
  const correct = rows.filter((r) => r.status === 'correct').length
  const settled = rows.length > 0 && rows.every((r) => r.status !== 'pending')

  return (
    <details className="group flex flex-col">
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-2 rounded-lg py-1 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-muted-foreground">{summaryText(rows)}</span>
          <span className="flex shrink-0 items-center gap-1 text-xs font-extrabold text-primary">
            <span className="group-open:hidden">See my picks</span>
            <span className="hidden group-open:inline">Hide picks</span>
            <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
          </span>
        </span>
        <span aria-hidden="true" className="flex gap-1">
          {rows.map((r) => (
            <span key={r.key} className={cn('h-1.5 flex-1 rounded-full', DOT[r.status])} />
          ))}
        </span>
      </summary>

      <ol className="mt-3 flex flex-col divide-y divide-border rounded-lg bg-background/40">
        {rows.map((r, i) => (
          <li key={r.key} className="flex items-center gap-3 px-3 py-2.5">
            <span className="w-5 shrink-0 text-xs font-bold text-muted-foreground tabular-nums">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-bold">{r.label}</span>
              <span className="truncate text-xs text-muted-foreground">
                {r.score ? `Final score ${r.score}` : [r.league, r.kickoff].filter(Boolean).join(' · ')}
              </span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="flex gap-1" aria-label={`Your pick: ${r.picks.join(' or ')}`}>
                {PICKS.map((p) => {
                  const picked = r.picks.includes(p)
                  const isResult = r.result === p
                  return (
                    <span
                      key={p}
                      aria-hidden="true"
                      className={cn(
                        'flex size-7 items-center justify-center rounded-md text-xs font-extrabold',
                        picked ? 'bg-brand text-foreground' : 'bg-surface text-muted-foreground/60',
                        isResult && 'ring-2 ring-foreground',
                      )}
                    >
                      {p}
                    </span>
                  )
                })}
              </span>
              <span
                className={cn(
                  'flex items-center gap-1 text-[11px] font-bold',
                  r.status === 'correct' && 'text-success',
                  r.status === 'wrong' && 'text-destructive',
                  (r.status === 'pending' || r.status === 'cancelled') && 'text-muted-foreground',
                )}
              >
                {r.status === 'correct' && <Check aria-hidden="true" className="size-3" />}
                {r.status === 'wrong' && <X aria-hidden="true" className="size-3" />}
                {r.status === 'cancelled' && <Minus aria-hidden="true" className="size-3" />}
                {STATUS_TEXT[r.status]}
                {r.result && <span className="sr-only">{`, result ${r.result}`}</span>}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        Highlighted boxes are your picks. Once a match is played, the real result has a white outline.
      </p>

      <div className="mt-3 flex flex-col gap-1.5">
        <span className="text-xs font-extrabold">Prizes</span>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {JACKPOT.prizes.map((p) => {
            const reached = settled && correct >= p.correct && !JACKPOT.prizes.some((q) => q.correct > p.correct && correct >= q.correct)
            return (
              <li
                key={p.correct}
                className={cn(
                  'flex flex-col rounded-lg px-2.5 py-2 text-xs',
                  reached ? 'bg-success/15 ring-1 ring-success' : 'bg-surface',
                )}
              >
                <span className="font-extrabold">{`${p.label} correct`}</span>
                <span className="text-muted-foreground">{p.share}</span>
                {reached && <span className="mt-0.5 font-bold text-success">Your prize tier</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </details>
  )
}
