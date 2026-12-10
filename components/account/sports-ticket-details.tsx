import { Check, Clock, Minus, X } from 'lucide-react'
import { formatOdds } from '@/lib/format'
import { formatKickoff } from '@/lib/ticket-format'
import { cn } from '@/lib/utils'

export type LegStatus = 'won' | 'lost' | 'void' | 'pending'

export type StoredLeg = {
  eventId?: string
  eventLabel?: string
  marketLabel?: string
  pickLabel?: string
  odds?: number
  startsAt?: number
  /** Virtual sports only: the round the match was played in. */
  round?: string
  /** Filled in by settlement; missing means the match has no result yet. */
  result?: { status: LegStatus; score?: string }
}

export const legStatus = (leg: StoredLeg): LegStatus => leg.result?.status ?? 'pending'

const STATUS_TEXT: Record<LegStatus, string> = {
  won: 'Won',
  lost: 'Lost',
  void: 'Void · counts as 1.00',
  pending: 'Waiting for result',
}

const STATUS_COLOR: Record<LegStatus, string> = {
  won: 'text-success',
  lost: 'text-destructive',
  void: 'text-muted-foreground',
  pending: 'text-muted-foreground',
}

const DOT: Record<LegStatus, string> = {
  won: 'bg-success',
  lost: 'bg-destructive',
  void: 'bg-muted-foreground/40 ring-1 ring-inset ring-muted-foreground',
  pending: 'bg-muted-foreground/40',
}

const ICON = { won: Check, lost: X, void: Minus, pending: Clock } as const

/** Small round mark used in the card preview, next to each pick. */
export function LegMark({ status }: { status: LegStatus }) {
  const Icon = ICON[status]
  return (
    <span
      className={cn(
        'flex size-4 shrink-0 items-center justify-center rounded-full',
        status === 'won' && 'bg-success/20 text-success',
        status === 'lost' && 'bg-destructive/20 text-destructive',
        (status === 'void' || status === 'pending') && 'bg-muted-foreground/15 text-muted-foreground',
      )}
    >
      <Icon aria-hidden="true" className="size-2.5" strokeWidth={3} />
      <span className="sr-only">{STATUS_TEXT[status]}</span>
    </span>
  )
}

function summaryText(legs: StoredLeg[]) {
  const count = (s: LegStatus) => legs.filter((l) => legStatus(l) === s).length
  const won = count('won')
  const lost = count('lost')
  const voided = count('void')
  const pending = count('pending')
  const picks = legs.length === 1 ? '1 pick' : `${legs.length} picks`
  if (won + lost + voided === 0) return `${picks} · waiting for results`
  const parts = [`${won} won`, `${lost} lost`]
  if (voided) parts.push(`${voided} void`)
  if (pending) parts.push(`${pending} waiting`)
  return parts.join(' · ')
}

export function SportsSummary({ legs }: { legs: StoredLeg[] }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-bold text-muted-foreground">{summaryText(legs)}</span>
      {legs.length > 1 && (
        <span aria-hidden="true" className="flex gap-1">
          {legs.map((l, i) => (
            <span key={i} className={cn('h-1.5 flex-1 rounded-full', DOT[legStatus(l)])} />
          ))}
        </span>
      )}
    </div>
  )
}

export function SportsLegList({ legs }: { legs: StoredLeg[] }) {
  return (
    <ol className="flex flex-col divide-y divide-border rounded-lg bg-background/40">
      {legs.map((leg, i) => {
        const status = legStatus(leg)
        const Icon = ICON[status]
        return (
          <li key={i} className="flex items-start gap-3 px-3 py-3">
            <span className="w-5 shrink-0 pt-0.5 text-xs font-bold text-muted-foreground tabular-nums">{i + 1}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-bold leading-snug">{leg.eventLabel}</span>
              <span className="text-xs text-muted-foreground">
                {leg.marketLabel ? `${leg.marketLabel} · ` : ''}
                <span className="font-bold text-foreground">{leg.pickLabel}</span>
              </span>
              {leg.startsAt && (
                <span className="text-xs text-muted-foreground">
                  {leg.round ? `Round ${leg.round} · ` : ''}
                  {formatKickoff(leg.startsAt)}
                </span>
              )}
              {leg.result?.score && (
                <span className="text-xs font-bold text-foreground">{`Final score ${leg.result.score}`}</span>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {leg.odds && (
                <span
                  className={cn(
                    'text-sm font-extrabold tabular-nums',
                    status === 'void' && 'text-muted-foreground line-through',
                  )}
                >
                  {formatOdds(leg.odds)}
                </span>
              )}
              <span className={cn('flex items-center gap-1 text-[11px] font-bold', STATUS_COLOR[status])}>
                <Icon aria-hidden="true" className="size-3" />
                {STATUS_TEXT[status]}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
