'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import { CheckCircle2, Loader2, Shuffle, Ticket, XCircle } from 'lucide-react'
import { buyLotteryTicket, quoteLotteryTicket } from '@/app/(site)/lotteries/actions'
import { formatMoney } from '@/lib/format'
import type { LotteryQuote, LotteryTicket } from '@/lib/lottery/games'
import { cn } from '@/lib/utils'

type Props = {
  gameCode: string
  stakes: number[]
  numberRule: { count: number; max: number } | null
  instant: boolean
  loggedIn: boolean
  testService: boolean
  /** Drops the card frame when the buy form sits inside the lottery slip. */
  embedded?: boolean
}

function newRequestId() {
  return `req-${crypto.randomUUID()}`
}

export function LotteryBuy({ gameCode, stakes, numberRule, instant, loggedIn, testService, embedded = false }: Props) {
  const [stake, setStake] = useState(stakes[0])
  const [numbers, setNumbers] = useState<number[]>([])
  const [quote, setQuote] = useState<LotteryQuote | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [ticket, setTicket] = useState<LotteryTicket | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const requestId = useRef<string | null>(null)
  const secondsLeft = useCountdown(quote?.expiresAt ?? null)

  const ready = !numberRule || numbers.length === numberRule.count

  function reset() {
    setQuote(null)
    setConfirmed(false)
    requestId.current = null
  }

  function toggle(n: number) {
    reset()
    setNumbers((cur) =>
      cur.includes(n) ? cur.filter((x) => x !== n) : numberRule && cur.length < numberRule.count ? [...cur, n] : cur,
    )
  }

  function quickPick() {
    if (!numberRule) return
    reset()
    const pool = Array.from({ length: numberRule.max }, (_, i) => i + 1)
    const out: number[] = []
    while (out.length < numberRule.count) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    setNumbers(out.sort((a, b) => a - b))
  }

  function getQuote() {
    setError(null)
    startTransition(async () => {
      const res = await quoteLotteryTicket({ gameCode, stakeXaf: stake, numbers: numberRule ? numbers : null })
      if (res.ok) {
        setQuote(res.quote)
        requestId.current = newRequestId()
      } else setError(res.message)
    })
  }

  function buy() {
    if (!quote) return
    setError(null)
    // The same request ID is reused on a retry so one purchase can never become two.
    requestId.current ??= newRequestId()
    const id = requestId.current
    startTransition(async () => {
      try {
        const res = await buyLotteryTicket({ quoteId: quote.quoteId, requestId: id, confirmed })
        if (res.ok) {
          setTicket(res.ticket)
          reset()
        } else {
          setError(res.message)
          if (res.code === 'QUOTE_EXPIRED' || res.code === 'NOT_FOUND') reset()
        }
      } catch {
        setError('We could not confirm your ticket. Tap Buy again: you will not be charged twice.')
      }
    })
  }

  if (ticket) {
    return (
      <Panel embedded={embedded}>
        <TicketResult ticket={ticket} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTicket(null)
              setNumbers([])
            }}
            className="h-11 flex-1 rounded-xl bg-surface-2 text-sm font-extrabold ring-1 ring-border hover:bg-accent"
          >
            Buy another
          </button>
          <Link
            href="/account/lottery-tickets"
            className="flex h-11 flex-1 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground"
          >
            My tickets
          </Link>
        </div>
      </Panel>
    )
  }

  if (!loggedIn) {
    return (
      <Panel embedded={embedded}>
        <PriceRow stake={stake} />
        <Link
          href="/sign-in"
          className="flex h-12 items-center justify-center rounded-xl bg-primary font-extrabold text-primary-foreground"
        >
          Log in to buy
        </Link>
      </Panel>
    )
  }

  const expired = quote !== null && secondsLeft === 0

  return (
    <Panel embedded={embedded}>
      {stakes.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold text-muted-foreground">Ticket price</legend>
          <div className="flex flex-wrap gap-2">
            {stakes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === stake}
                onClick={() => {
                  reset()
                  setStake(s)
                }}
                className={cn(
                  'h-10 rounded-full px-4 text-sm font-extrabold tabular-nums ring-1 ring-border',
                  s === stake ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface-2 hover:bg-accent',
                )}
              >
                {formatMoney(s)}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {numberRule && (
        <fieldset className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-sm font-bold text-muted-foreground">
              Your numbers{' '}
              <span className="tabular-nums text-foreground">
                {numbers.length}/{numberRule.count}
              </span>
            </legend>
            <button
              type="button"
              onClick={quickPick}
              className="flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-primary hover:bg-accent"
            >
              <Shuffle className="size-4" aria-hidden="true" />
              Quick pick
            </button>
          </div>
          <div className="grid grid-cols-9 gap-1.5">
            {Array.from({ length: numberRule.max }, (_, i) => i + 1).map((n) => {
              const on = numbers.includes(n)
              const full = !on && numbers.length >= numberRule.count
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={on}
                  aria-label={`Number ${n}`}
                  disabled={full}
                  onClick={() => toggle(n)}
                  className={cn(
                    'aspect-square rounded-full text-sm font-extrabold tabular-nums ring-1 ring-border transition-colors',
                    on ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface-2 hover:bg-accent',
                    full && 'opacity-40',
                  )}
                >
                  {n}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <PriceRow stake={stake} />

      {quote && !expired ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 rounded-lg bg-background p-3 text-sm ring-1 ring-border">
            <p className="flex justify-between gap-2">
              <span className="text-muted-foreground">Draw</span>
              <span className="font-bold">{quote.drawLabel}</span>
            </p>
            {quote.numbers && (
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">Numbers</span>
                <span className="font-bold tabular-nums">{quote.numbers.join(' · ')}</span>
              </p>
            )}
            <p className="flex justify-between gap-2">
              <span className="text-muted-foreground">Price held for</span>
              <span className="font-bold tabular-nums" aria-live="polite">
                {secondsLeft}s
              </span>
            </p>
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              I confirm this {formatMoney(quote.stakeXaf)} ticket. Tickets can&apos;t be cancelled once bought.
            </span>
          </label>
          <button
            type="button"
            onClick={buy}
            disabled={!confirmed || pending}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-extrabold text-primary-foreground disabled:opacity-50"
          >
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Ticket className="size-5" aria-hidden="true" />}
            Buy ticket · {formatMoney(quote.stakeXaf)}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={getQuote}
          disabled={!ready || pending}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-extrabold text-primary-foreground disabled:opacity-50"
        >
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {expired ? 'Price expired: check again' : ready ? 'Continue' : `Choose ${numberRule!.count - numbers.length} more`}
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      {testService && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Test service: tickets are for testing and no money is taken from your balance.
          {instant && ' Instant results here are random samples.'}
        </p>
      )}
    </Panel>
  )
}

function Panel({ children, embedded }: { children: React.ReactNode; embedded: boolean }) {
  return <div className={cn('flex flex-col gap-4', !embedded && 'rounded-xl bg-surface p-4 ring-1 ring-border')}>{children}</div>
}

function PriceRow({ stake }: { stake: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-bold text-muted-foreground">Ticket</span>
      <span className="text-xl font-black tabular-nums">{formatMoney(stake)}</span>
    </div>
  )
}

export function TicketResult({ ticket }: { ticket: LotteryTicket }) {
  const icon =
    ticket.state === 'LOST' ? (
      <XCircle className="size-6 text-muted-foreground" aria-hidden="true" />
    ) : (
      <CheckCircle2 className="size-6 text-success" aria-hidden="true" />
    )
  const title =
    ticket.state === 'WON'
      ? `You won ${ticket.prize}`
      : ticket.state === 'LOST'
        ? 'No win this time'
        : ticket.state === 'PROCESSING'
          ? 'Being processed'
          : 'Ticket bought'
  return (
    <div role="status" className="flex items-start gap-3">
      {icon}
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-extrabold">{title}</p>
        <p className="text-sm text-muted-foreground">
          Ticket {ticket.ticketId} · {ticket.state === 'WAITING_DRAW' ? `Draw: ${ticket.drawLabel}` : ticket.gameName}
        </p>
        {ticket.numbers && <p className="text-sm font-bold tabular-nums">{ticket.numbers.join(' · ')}</p>}
      </div>
    </div>
  )
}

function useCountdown(expiresAt: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!expiresAt) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [expiresAt])
  if (!expiresAt) return null
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000))
}
