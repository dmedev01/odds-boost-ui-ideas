'use client'

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Loader2, PauseCircle, X, XCircle } from 'lucide-react'
import { formatMoney } from '@/lib/format'
import { payoutBreakdown } from '@/lib/payout'
import { cn } from '@/lib/utils'
import type { CashOutTicket } from './tickets'

export type SheetStage = 'offer' | 'changed' | 'paused' | 'confirming' | 'done' | 'failed'

const OFFER_SECONDS = 8
const RETRY_SECONDS = 6
const BALANCE = 8400

const TITLES: Record<SheetStage, string> = {
  offer: 'Cash out this bet?',
  changed: 'The offer changed',
  confirming: 'Cashing out',
  paused: 'Cash out paused',
  done: 'Cashed out',
  failed: 'Cash out failed',
}

const primary =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-extrabold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60'
const secondary =
  'inline-flex h-12 w-full items-center justify-center rounded-lg bg-surface-2 px-4 text-sm font-bold text-foreground ring-1 ring-border hover:ring-primary'

export function CashOutSheet({
  ticket,
  initialStage,
  onClose,
}: {
  ticket: CashOutTicket
  initialStage: SheetStage
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const attemptsRef = useRef(0)
  const [stage, setStage] = useState<SheetStage>(initialStage)
  const [offer, setOffer] = useState(initialStage === 'changed' ? lowerOffer(ticket.offer) : ticket.offer)
  const [previous, setPrevious] = useState<number | null>(initialStage === 'changed' ? ticket.offer : null)
  const [seconds, setSeconds] = useState(initialStage === 'paused' ? RETRY_SECONDS : OFFER_SECONDS)

  useEffect(() => {
    dialogRef.current?.showModal()
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (stage !== 'offer' && stage !== 'changed' && stage !== 'paused') return
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [stage])

  function go(next: SheetStage) {
    setStage(next)
    setSeconds(next === 'paused' ? RETRY_SECONDS : OFFER_SECONDS)
  }

  function confirm() {
    const firstTry = attemptsRef.current === 0 && stage === 'offer'
    attemptsRef.current += 1
    setStage('confirming')
    timerRef.current = setTimeout(() => {
      if (firstTry) {
        setPrevious(offer)
        setOffer(lowerOffer(offer))
        go('changed')
      } else {
        go('done')
      }
    }, 1200)
  }

  function refresh() {
    setPrevious(null)
    setSeconds(OFFER_SECONDS)
  }

  const close = () => dialogRef.current?.close()
  const expired = (stage === 'offer' || stage === 'changed') && seconds === 0
  const profit = offer - ticket.stake
  const fullWinNet = payoutBreakdown(ticket.stake, ticket.potential).net

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="cash-out-title"
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-surface p-0 text-foreground ring-1 ring-border backdrop:bg-background/75 md:inset-0 md:m-auto md:h-fit md:max-w-md md:rounded-2xl"
    >
      <div className="flex flex-col gap-4 p-4 pb-6 md:p-6">
        <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-border md:hidden" />
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm text-muted-foreground">
              {ticket.label} · {ticket.type}
            </p>
            <h2 id="cash-out-title" className="text-xl font-black">
              {TITLES[stage]}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        {(stage === 'offer' || stage === 'changed' || stage === 'confirming') && (
          <>
            <div className="flex flex-col gap-1 rounded-xl bg-surface-2 p-4">
              <p className="text-sm font-bold text-muted-foreground">
                {previous ? 'New offer' : 'You get now'}
              </p>
              <p className="text-4xl font-black tabular-nums">{formatMoney(offer)}</p>
              {previous && (
                <p className="text-sm text-muted-foreground">
                  Was <del className="tabular-nums">{formatMoney(previous)}</del> · {ticket.changeReason}
                </p>
              )}
              <OfferTimer seconds={seconds} running={stage !== 'confirming'} />
            </div>

            <dl className="flex flex-col gap-2 text-sm">
              <Row label="Your stake" value={formatMoney(ticket.stake)} />
              <Row label="Potential winnings if every selection wins" value={formatMoney(fullWinNet)} />
              <Row
                label={profit >= 0 ? 'Profit on your stake' : 'Loss on your stake'}
                value={`${profit >= 0 ? '+' : ''}${formatMoney(profit)}`}
                tone={profit >= 0 ? 'success' : 'destructive'}
              />
            </dl>

            <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
              {'Cashing out settles the whole ticket now. You will not get '}
              <span className="font-bold text-foreground">{formatMoney(fullWinNet)}</span>
              {', even if every selection wins.'}
            </p>

            <div className="flex flex-col gap-2">
              {expired ? (
                <>
                  <p role="status" className="text-sm font-bold">
                    This offer has expired. Refresh to see the latest amount.
                  </p>
                  <button type="button" className={primary} onClick={refresh}>
                    Refresh offer
                  </button>
                </>
              ) : (
                <button type="button" className={primary} onClick={confirm} disabled={stage === 'confirming'}>
                  {stage === 'confirming' ? (
                    <>
                      <Loader2 className="size-5 animate-spin" aria-hidden />
                      Cashing out…
                    </>
                  ) : (
                    `Cash out ${formatMoney(offer)}`
                  )}
                </button>
              )}
              <button type="button" className={secondary} onClick={close} disabled={stage === 'confirming'}>
                Keep my bet
              </button>
            </div>
          </>
        )}

        {stage === 'paused' && (
          <>
            <StatusBlock icon={PauseCircle} tone="primary">
              {ticket.pauseReason} Offers come back when betting reopens on that match.
            </StatusBlock>
            <div className="flex flex-col gap-2">
              <button type="button" className={primary} disabled={seconds > 0} onClick={() => go('offer')}>
                {seconds > 0 ? `Try again in ${seconds}s` : 'Try again'}
              </button>
              <button type="button" className={secondary} onClick={close}>
                Keep my bet
              </button>
            </div>
          </>
        )}

        {stage === 'done' && (
          <>
            <StatusBlock icon={CheckCircle2} tone="success">
              <span className="font-bold text-foreground">{formatMoney(offer)}</span> was added to your balance. This
              ticket is now settled as cashed out.
            </StatusBlock>
            <dl className="flex flex-col gap-2 text-sm">
              <Row label="New balance" value={formatMoney(BALANCE + offer)} />
            </dl>
            <button type="button" className={primary} onClick={close}>
              Done
            </button>
          </>
        )}

        {stage === 'failed' && (
          <>
            <StatusBlock icon={XCircle} tone="destructive">
              Your bet is still open and nothing changed in your balance. Check your connection and try again.
            </StatusBlock>
            <div className="flex flex-col gap-2">
              <button type="button" className={primary} onClick={() => go('offer')}>
                Try again
              </button>
              <button type="button" className={secondary} onClick={close}>
                Keep my bet
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}

function lowerOffer(amount: number) {
  return Math.round((amount * 0.94) / 10) * 10
}

function OfferTimer({ seconds, running }: { seconds: number; running: boolean }) {
  if (seconds === 0) return null
  return (
    <div className="mt-2 flex items-center gap-2" aria-hidden>
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-linear"
          style={{ width: `${(seconds / OFFER_SECONDS) * 100}%` }}
        />
      </div>
      <span className="w-24 text-right text-xs font-bold tabular-nums text-muted-foreground">
        {running ? `Held for ${seconds}s` : 'Checking…'}
      </span>
    </div>
  )
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'success' | 'destructive' }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'font-bold tabular-nums',
          tone === 'success' && 'text-success',
          tone === 'destructive' && 'text-destructive',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function StatusBlock({
  icon: Icon,
  tone,
  children,
}: {
  icon: typeof CheckCircle2
  tone: 'primary' | 'success' | 'destructive'
  children: React.ReactNode
}) {
  return (
    <div role="status" className="flex gap-3 rounded-xl bg-surface-2 p-4">
      <Icon
        className={cn(
          'mt-0.5 size-6 shrink-0',
          tone === 'primary' && 'text-primary',
          tone === 'success' && 'text-success',
          tone === 'destructive' && 'text-destructive',
        )}
        aria-hidden
      />
      <p className="text-pretty text-sm leading-relaxed text-foreground/80">{children}</p>
    </div>
  )
}
