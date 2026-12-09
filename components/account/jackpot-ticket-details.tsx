import type { ReactNode } from 'react'
import { Check, Clock, Minus, X } from 'lucide-react'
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

/** Score line and 15-dot strip, shown on the card and at the top of the panel. */
export function JackpotSummary({ rows, action }: { rows: JackpotTicketRow[]; action?: ReactNode }) {
  return (
    <span className="flex flex-col gap-2">
      <span className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-muted-foreground">{summaryText(rows)}</span>
        {action}
      </span>
      <span aria-hidden="true" className="flex gap-1">
        {rows.map((r) => (
          <span key={r.key} className={cn('h-1.5 flex-1 rounded-full', DOT[r.status])} />
        ))}
      </span>
    </span>
  )
}

export function JackpotPicks({ rows }: { rows: JackpotTicketRow[] }) {
  const correct = rows.filter((r) => r.status === 'correct').length
  const settled = rows.length > 0 && rows.every((r) => r.status !== 'pending')

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col divide-y divide-border rounded-lg bg-background/40">
        {rows.map((r, i) => (
          <li key={r.key} className="flex items-start gap-3 px-3 py-2.5">
            <span className="w-5 shrink-0 pt-0.5 text-xs font-bold text-muted-foreground tabular-nums">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-bold leading-snug">{r.label}</span>
              <span className="text-xs text-muted-foreground">{[r.league, r.kickoff].filter(Boolean).join(' · ')}</span>
              {r.score && <span className="text-xs font-bold">{`Final score ${r.score}`}</span>}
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
                {r.status === 'pending' && <Clock aria-hidden="true" className="size-3" />}
                {r.status === 'cancelled' && <Minus aria-hidden="true" className="size-3" />}
                {STATUS_TEXT[r.status]}
                {r.result && <span className="sr-only">{`, result ${r.result}`}</span>}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Highlighted boxes are your picks. Once a match is played, the real result has a white outline.
      </p>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-extrabold">Prizes</span>
        <ul className="grid grid-cols-2 gap-1.5">
          {JACKPOT.prizes.map((p) => {
            const reached =
              settled && correct >= p.correct && !JACKPOT.prizes.some((q) => q.correct > p.correct && correct >= q.correct)
            return (
              <li
                key={p.correct}
                className={cn('flex flex-col rounded-lg px-2.5 py-2 text-xs', reached ? 'bg-success/15 ring-1 ring-success' : 'bg-background/40')}
              >
                <span className="font-extrabold">{`${p.label} correct`}</span>
                <span className="text-muted-foreground">{p.share}</span>
                {reached && <span className="mt-0.5 font-bold text-success">Your prize tier</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
