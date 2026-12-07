import type { LeagueOutcome } from '@/lib/data/prediction-league'
import { cn } from '@/lib/utils'

const OUTCOME: Record<LeagueOutcome, { label: (p: number) => string; className: string }> = {
  correct: { label: (p) => `+${p} pts`, className: 'bg-success/15 text-success' },
  wrong: { label: () => '0 pts', className: 'bg-surface-2 text-muted-foreground' },
  void: { label: () => 'Void', className: 'bg-surface-2 text-muted-foreground' },
  waiting: { label: () => 'Waiting', className: 'bg-surface-2 text-muted-foreground' },
}

export function OutcomeTag({ outcome, points }: { outcome: LeagueOutcome; points: number }) {
  const o = OUTCOME[outcome]
  return (
    <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums', o.className)}>
      {o.label(points)}
    </span>
  )
}
