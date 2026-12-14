import type { BetRow } from '@/lib/wallet'
import { formatMoney, formatOdds } from '@/lib/format'
import { netPayout } from '@/lib/payout'
import { formatPlacedAt } from '@/lib/ticket-format'
import { cn } from '@/lib/utils'
import { jackpotTicketRows, type JackpotOutcome } from '@/lib/data/jackpot'
import { JackpotPicks, JackpotSummary } from '@/components/account/jackpot-ticket-details'
import {
  LegMark,
  SportsLegList,
  SportsSummary,
  legStatus,
  type StoredLeg,
} from '@/components/account/sports-ticket-details'
import { SeeDetailsLink, TicketSheet } from '@/components/account/ticket-sheet'
import { CrashDetails, CrashSummary, isCrashRound, type CrashRound } from '@/components/account/virtual-ticket-details'
import type { ReactNode } from 'react'

const PRODUCT_LABEL: Record<string, string> = {
  sports: 'Sports',
  jackpot: 'Jackpot',
  hippique: 'Hippique',
  lottery: 'Lottery',
  instant: 'Instant',
  virtual: 'Virtuals',
}

const STATUS_PILL: Record<string, string> = {
  won: 'bg-success/15 text-success',
  lost: 'bg-destructive/15 text-destructive',
}

const PREVIEW_LEGS = 4

/** Virtuals cards name the game and round(s) played, so players can tell tickets apart. */
function virtualGameLine(product: string, legs: StoredLeg[], crash: CrashRound | null): string | null {
  if (product !== 'virtual') return null
  if (crash) return `Game: ${crash.game} · Round ${crash.roundId}`
  const rounds = [...new Set(legs.map((l) => l.round).filter(Boolean))]
  if (rounds.length === 0) return null
  return `${rounds.length > 1 ? 'Rounds' : 'Round'} ${rounds.join(', ')}`
}

export function BetHistory({
  bets,
  filtered = false,
  jackpotResults,
}: {
  bets: BetRow[]
  filtered?: boolean
  /** Overrides the official results; used by the design-review states pages. */
  jackpotResults?: Record<string, JackpotOutcome>
}) {
  if (bets.length === 0) {
    return (
      <p className="rounded-xl bg-surface p-8 text-center text-sm text-muted-foreground">
        {filtered
          ? 'No bets match these filters. Try another date or product.'
          : 'No tickets yet. Your bets and tickets will appear here.'}
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {bets.map((b) => (
        <TicketCard key={b.id} bet={b} jackpotResults={jackpotResults} />
      ))}
    </ul>
  )
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase',
        STATUS_PILL[status] ?? 'bg-primary/15 text-primary',
      )}
    >
      {status}
    </span>
  )
}

function TicketCard({ bet: b, jackpotResults }: { bet: BetRow; jackpotResults?: Record<string, JackpotOutcome> }) {
  const legs = (b.selections as StoredLeg[]) ?? []
  const isJackpot = b.product === 'jackpot'
  const crash = isCrashRound(legs[0]) ? legs[0] : null
  const rows = isJackpot ? jackpotTicketRows(legs, jackpotResults, new Date(b.createdAt)) : []
  const placed = formatPlacedAt(b.createdAt)
  const product = PRODUCT_LABEL[b.product] ?? b.product
  const win = b.potentialWin ? netPayout(b.stake, b.potentialWin) : null

  const details = (trigger: ReactNode, compact = false) => (
    <TicketSheet title={b.betType} subtitle={`${product} · Ticket ${b.reference}`} trigger={trigger} compact={compact}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">{`Placed ${placed}`}</span>
          <StatusPill status={b.status} />
        </div>

        {crash ? (
          <CrashDetails round={crash} />
        ) : isJackpot ? (
          <>
            <JackpotSummary rows={rows} />
            <JackpotPicks rows={rows} />
          </>
        ) : (
          <>
            <SportsSummary legs={legs} />
            <SportsLegList legs={legs} />
          </>
        )}

        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-lg bg-background/40 p-3 text-sm">
          {!isJackpot && !crash && b.totalOdds && (
            <>
              <dt className="text-muted-foreground">Total odds</dt>
              <dd className="text-right font-extrabold tabular-nums">{formatOdds(Number(b.totalOdds))}</dd>
            </>
          )}
          <dt className="text-muted-foreground">Stake</dt>
          <dd className="text-right font-extrabold tabular-nums">{formatMoney(b.stake)}</dd>
          {win !== null && (
            <>
              <dt className="text-muted-foreground">{b.status === 'open' ? 'Potential winnings' : 'Winnings'}</dt>
              <dd
                className={cn(
                  'text-right font-extrabold tabular-nums',
                  b.status === 'lost' ? 'text-muted-foreground' : 'text-success',
                )}
              >
                {b.status === 'lost' ? formatMoney(0) : formatMoney(win)}
              </dd>
            </>
          )}
        </dl>
      </div>
    </TicketSheet>
  )

  const hiddenLegs = legs.length - PREVIEW_LEGS
  const gameLine = virtualGameLine(b.product, legs, crash)

  return (
    <li className="flex flex-col gap-3 rounded-xl bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded bg-brand px-2 py-0.5 text-[11px] font-extrabold uppercase">{product}</span>
          <span className="truncate text-sm font-extrabold">{b.betType}</span>
        </span>
        <StatusPill status={b.status} />
      </div>

      {gameLine && <p className="-mt-2 truncate text-xs text-muted-foreground">{gameLine}</p>}

      {crash ? (
        <CrashSummary round={crash} />
      ) : isJackpot ? (
        details(<JackpotSummary rows={rows} action={<SeeDetailsLink label="See my picks" />} />)
      ) : (
        <div className="flex flex-col gap-1">
        <ul className="flex flex-col gap-1.5">
          {legs.slice(0, PREVIEW_LEGS).map((s, i) => (
            <li key={i} className="flex items-center gap-2 text-xs">
              <LegMark status={legStatus(s)} />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {s.eventLabel} · <span className="font-bold text-foreground">{s.pickLabel}</span>
              </span>
              {s.odds && <span className="shrink-0 font-bold tabular-nums">{formatOdds(s.odds)}</span>}
            </li>
          ))}
        </ul>
          {hiddenLegs > 0 && <span className="pl-6 text-xs text-muted-foreground">+{hiddenLegs} more</span>}
        </div>
      )}

      <div className="flex flex-col gap-1.5 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate text-muted-foreground">
            {b.reference} · {placed}
          </span>
          {!isJackpot && (
            <span className="shrink-0">
              {details(
                <SeeDetailsLink label={crash ? 'See round' : legs.length > 1 ? 'See all picks' : 'See my pick'} />,
                true,
              )}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-bold">
          <span className="whitespace-nowrap">Stake {formatMoney(b.stake)}</span>
          {win !== null && b.status !== 'lost' && (
            <span className="whitespace-nowrap text-success">
              {b.status === 'won' ? 'Won ' : 'Potential winnings '}
              {formatMoney(win)}
            </span>
          )}
        </div>
      </div>
    </li>
  )
}
