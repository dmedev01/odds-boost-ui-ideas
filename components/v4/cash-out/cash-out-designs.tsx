'use client'

import { useState } from 'react'
import { Banknote, Ticket } from 'lucide-react'
import { formatMoney, formatOdds } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CashOutSheet, type SheetStage } from './cash-out-sheet'
import { TICKETS, type CashOutTicket } from './tickets'

type Open = { ticket: CashOutTicket; stage: SheetStage; key: number }

const REVIEW_STATES: { stage: SheetStage; label: string }[] = [
  { stage: 'offer', label: 'Offer' },
  { stage: 'changed', label: 'Offer changed' },
  { stage: 'paused', label: 'Paused' },
  { stage: 'failed', label: 'Failed' },
  { stage: 'done', label: 'Done' },
]

export function CashOutDesigns() {
  const [open, setOpen] = useState<Open | null>(null)
  const show = (ticket: CashOutTicket, stage: SheetStage = 'offer') =>
    setOpen({ ticket, stage, key: Date.now() })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 rounded-xl bg-surface p-3 ring-1 ring-border">
        <p className="text-xs font-bold text-muted-foreground">Design review · open the sheet in a state</p>
        <ul className="flex flex-wrap gap-1.5">
          {REVIEW_STATES.map((s) => (
            <li key={s.stage}>
              <button
                type="button"
                onClick={() => show(TICKETS[0], s.stage)}
                className="flex h-9 items-center rounded-full bg-surface-2 px-3 text-xs font-bold ring-1 ring-border hover:ring-primary"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-6">
        <Surface
          id="markets"
          title="On markets"
          note="A short label on markets that allow cash out, so players know before they bet. Text, not just an icon."
        >
          <MarketsDemo />
        </Surface>
        <Surface
          id="slip"
          title="Slip · My bets tab"
          note="Open bets show the live offer as a button. Bets without an offer say why instead of hiding it."
        >
          <SlipDemo onCashOut={show} />
        </Surface>
        <Surface
          id="page"
          title="My bets page"
          note="Same button and the same sheet as the slip, in place of V2's $ button."
        >
          <MyBetsDemo onCashOut={show} />
        </Surface>
      </div>

      {open && (
        <CashOutSheet key={open.key} ticket={open.ticket} initialStage={open.stage} onClose={() => setOpen(null)} />
      )}
    </div>
  )
}

function Surface({ id, title, note, children }: { id: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`surface-${id}`} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id={`surface-${id}`} className="text-lg font-black">
          {title}
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{note}</p>
      </div>
      <div className="mx-auto w-full max-w-sm">{children}</div>
    </section>
  )
}

export function CashOutLabel() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-xs font-bold text-success">
      <Banknote className="size-3.5" aria-hidden />
      Cash out
    </span>
  )
}

const MARKETS = [
  { name: 'Match result (1X2)', cashOut: true, picks: [['1', 4.1], ['X', 1.42], ['2', 6.5]] },
  { name: 'Over/Under 2.5', cashOut: true, picks: [['Over', 2.9], ['Under', 1.38]] },
  { name: 'Correct score', cashOut: false, picks: [['0-0', 1.6], ['1-0', 5.2], ['0-1', 7.0]] },
] as const

function MarketsDemo() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-surface">
      <div className="flex items-center justify-between gap-2 bg-brand px-4 py-3">
        <p className="text-sm font-extrabold">Panama vs Egypt</p>
        <span className="text-xs font-bold text-destructive">{'LIVE 67′'}</span>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {MARKETS.map((m) => (
          <li key={m.name} className="flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">{m.name}</h3>
              {m.cashOut && <CashOutLabel />}
            </div>
            <div className={cn('grid gap-2', m.picks.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
              {m.picks.map(([label, odds]) => (
                <span
                  key={label}
                  className="flex h-11 items-center justify-between gap-2 rounded-lg bg-surface-2 px-3 text-sm whitespace-nowrap"
                >
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-black tabular-nums">{formatOdds(odds)}</span>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SlipDemo({ onCashOut }: { onCashOut: (t: CashOutTicket) => void }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-surface">
      <div className="flex items-center gap-2 bg-brand px-4 py-3">
        <Ticket className="size-4" aria-hidden />
        <p className="text-sm font-extrabold">Coupon</p>
      </div>
      <div className="flex gap-1 p-3 pb-0" role="tablist" aria-label="Slip">
        <span role="tab" aria-selected="false" className="flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-bold text-muted-foreground">
          Coupon
        </span>
        <span role="tab" aria-selected="true" className="flex h-10 flex-1 items-center justify-center rounded-lg bg-surface-2 text-sm font-extrabold">
          {`My bets (${TICKETS.length})`}
        </span>
      </div>
      <ul className="flex flex-col gap-2 p-3">
        {TICKETS.map((t) => (
          <li key={t.id}>
            <TicketCard ticket={t} compact onCashOut={() => onCashOut(t)} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function MyBetsDemo({ onCashOut }: { onCashOut: (t: CashOutTicket) => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-background p-3 ring-1 ring-border">
      <h3 className="text-xl font-black">My bets</h3>
      <div className="flex gap-1 rounded-lg bg-surface p-1" role="tablist" aria-label="Bets">
        <span role="tab" aria-selected="true" className="flex h-9 flex-1 items-center justify-center rounded-md bg-surface-2 text-sm font-extrabold">
          {`Open (${TICKETS.length})`}
        </span>
        <span role="tab" aria-selected="false" className="flex h-9 flex-1 items-center justify-center rounded-md text-sm font-bold text-muted-foreground">
          Settled
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {TICKETS.map((t) => (
          <li key={t.id}>
            <TicketCard ticket={t} onCashOut={() => onCashOut(t)} />
          </li>
        ))}
      </ul>
    </div>
  )
}

const STATUS_LABEL = { won: 'Won', live: 'Live', pending: 'Not started' } as const

function TicketCard({ ticket, compact, onCashOut }: { ticket: CashOutTicket; compact?: boolean; onCashOut: () => void }) {
  return (
    <article aria-label={ticket.label} className="flex flex-col gap-3 rounded-xl bg-surface-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold">{ticket.type}</p>
        <span className="text-xs text-muted-foreground">{ticket.label}</span>
      </div>
      {!compact && (
        <ul className="flex flex-col gap-1.5">
          {ticket.selections.map((s) => (
            <li key={s.event} className="flex items-center justify-between gap-2 text-sm">
              <span className="min-w-0 truncate">
                <span className="font-bold">{s.pick}</span>
                <span className="text-muted-foreground">{` · ${s.event}`}</span>
              </span>
              <span
                className={cn(
                  'shrink-0 text-xs font-bold',
                  s.status === 'won' && 'text-success',
                  s.status === 'live' && 'text-destructive',
                  s.status === 'pending' && 'text-muted-foreground',
                )}
              >
                {STATUS_LABEL[s.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <span className="whitespace-nowrap text-muted-foreground">{`Stake ${formatMoney(ticket.stake)}`}</span>
        <span className="whitespace-nowrap font-bold">{`To win ${formatMoney(ticket.potential)}`}</span>
      </div>
      {ticket.available ? (
        <button
          type="button"
          onClick={onCashOut}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-success/15 px-3 text-sm font-extrabold text-success ring-1 ring-success/40 hover:bg-success/25"
        >
          <Banknote className="size-4 shrink-0" aria-hidden />
          <span className="whitespace-nowrap">{`Cash out ${formatMoney(ticket.offer)}`}</span>
        </button>
      ) : (
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          Cash out is not available on this bet right now.
        </p>
      )}
    </article>
  )
}
