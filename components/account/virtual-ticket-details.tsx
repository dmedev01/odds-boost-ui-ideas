import { Check, Clock, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** One crash-game bet (Aviator, Euro Crash…). Stored as the ticket's only selection. */
export type CrashRound = {
  kind: 'crash'
  game: string
  roundId: string
  /** Multiplier the player cashed out at; missing means they did not cash out. */
  cashOutAt?: number
  /** Where the round ended; missing while the round is still running. */
  crashPoint?: number
  autoCashOut?: number
}

export const isCrashRound = (value: unknown): value is CrashRound =>
  typeof value === 'object' && value !== null && (value as CrashRound).kind === 'crash'

const times = (n: number) => `${n.toFixed(2)}×`

type Outcome = 'cashed' | 'missed' | 'running'

const outcomeOf = (r: CrashRound): Outcome =>
  r.cashOutAt ? 'cashed' : r.crashPoint ? 'missed' : 'running'

const HEADLINE: Record<Outcome, (r: CrashRound) => string> = {
  cashed: (r) => `Cashed out at ${times(r.cashOutAt!)}`,
  missed: (r) => `Not cashed out · round ended at ${times(r.crashPoint!)}`,
  running: () => 'Round in progress',
}

const ICON = { cashed: Check, missed: X, running: Clock } as const

/** Card body: what happened in the round, in one line, plus a scale showing cash-out vs. end of round. */
export function CrashSummary({ round }: { round: CrashRound }) {
  const outcome = outcomeOf(round)
  const Icon = ICON[outcome]
  return (
    <div className="flex flex-col gap-2">
      <span
        className={cn(
          'flex items-center gap-2 text-sm font-bold',
          outcome === 'cashed' && 'text-success',
          outcome === 'missed' && 'text-destructive',
          outcome === 'running' && 'text-muted-foreground',
        )}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.5} />
        {HEADLINE[outcome](round)}
      </span>
      {outcome === 'cashed' && round.crashPoint && (
        <span className="text-xs text-muted-foreground">{`Round ended at ${times(round.crashPoint)}`}</span>
      )}
      {outcome !== 'running' && <MultiplierScale round={round} />}
    </div>
  )
}

/** A bar from 1.00× to where the round ended, with a marker where the player cashed out. */
function MultiplierScale({ round }: { round: CrashRound }) {
  const end = round.crashPoint ?? round.cashOutAt ?? 1
  const max = Math.max(end, round.cashOutAt ?? 0, 1.01)
  const pos = (n: number) => `${Math.min(100, Math.max(0, ((n - 1) / (max - 1)) * 100))}%`
  return (
    <div aria-hidden="true" className="flex flex-col gap-1">
      <div className="relative h-1.5 rounded-full bg-muted-foreground/25">
        <div
          className={cn('absolute inset-y-0 left-0 rounded-full', round.cashOutAt ? 'bg-success' : 'bg-destructive')}
          style={{ width: round.cashOutAt ? pos(round.cashOutAt) : '100%' }}
        />
      </div>
      <div className="flex justify-between text-[11px] font-bold text-muted-foreground tabular-nums">
        <span>1.00×</span>
        <span>{times(end)}</span>
      </div>
    </div>
  )
}

export function CrashDetails({ round }: { round: CrashRound }) {
  const rows: [string, string][] = [
    ['Game', round.game],
    ['Round', round.roundId],
    ['Auto cash-out', round.autoCashOut ? times(round.autoCashOut) : 'Off'],
    ['You cashed out at', round.cashOutAt ? times(round.cashOutAt) : round.crashPoint ? 'Did not cash out' : '—'],
    ['Round ended at', round.crashPoint ? times(round.crashPoint) : 'Still running'],
  ]
  return (
    <div className="flex flex-col gap-3">
      <CrashSummary round={round} />
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-lg bg-background/40 p-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
