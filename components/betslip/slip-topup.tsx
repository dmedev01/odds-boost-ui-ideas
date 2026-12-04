'use client'

import { useState, type ReactNode } from 'react'
import { Check, Loader2, Smartphone, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { moveFunds } from '@/app/actions/wallet'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

const PROVIDERS = [
  { id: 'mtn', label: 'MTN MoMo' },
  { id: 'orange', label: 'Orange Money' },
] as const

export type PlaceResult = { ok: true } | { ok: false; error: string }

type Phase = 'form' | 'paying' | 'placing' | 'done' | 'betFailed'
type StepState = 'todo' | 'active' | 'done' | 'failed'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Keeps each step on screen long enough to read, even when the server answers instantly. */
async function atLeast<T>(ms: number, work: Promise<T>): Promise<T> {
  const [result] = await Promise.all([work, wait(ms)])
  return result
}

/**
 * Shows the top-up form instead of `children` (the normal place button) when the
 * player is short. Once a payment starts it stays mounted until the bet resolves,
 * because the deposit refreshes the balance and `needed` turns false mid-flow.
 */
export function SlipTopUp({
  needed,
  shortfall,
  onPaid,
  children,
}: {
  needed: boolean
  shortfall: number
  onPaid: () => Promise<PlaceResult>
  children: ReactNode
}) {
  const [phase, setPhase] = useState<Phase>('form')
  const [amount, setAmount] = useState(0)
  const [method, setMethod] = useState<(typeof PROVIDERS)[number]['id']>('mtn')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const phoneValid = /^6\d{8}$/.test(phone)
  const provider = PROVIDERS.find((p) => p.id === method)!.label

  if (phase === 'form' && !needed) return <>{children}</>

  const topUpAmount = phase === 'form' ? Math.max(500, Math.ceil(shortfall / 100) * 100) : amount

  async function placeBet() {
    setError(null)
    setPhase('placing')
    const result = await atLeast(800, onPaid())
    if (!result.ok) {
      setError(result.error)
      setPhase('betFailed')
      return
    }
    setPhase('done')
    await wait(2000)
    setPhase('form')
  }

  async function pay() {
    setError(null)
    setAmount(topUpAmount)
    setPhase('paying')
    // With a real MoMo/Orange push, this must poll the payment until it is approved or declined.
    const result = await atLeast(1500, moveFunds({ direction: 'deposit', amount: topUpAmount, method, phone }))
    if (!result.ok) {
      setError(result.error)
      setPhase('form')
      return
    }
    await placeBet()
  }

  if (phase !== 'form') {
    const payState: StepState = phase === 'paying' ? 'active' : 'done'
    const receivedState: StepState = phase === 'paying' ? 'todo' : 'done'
    const betState: StepState =
      phase === 'placing' ? 'active' : phase === 'done' ? 'done' : phase === 'betFailed' ? 'failed' : 'todo'

    return (
      <div className="flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/10 p-3">
        <ol className="flex flex-col gap-2.5" aria-label="Payment progress">
          <Step state={payState} title={`Approve ${formatMoney(amount)} on your phone`} detail={`${provider} · +237 ${phone}`} />
          <Step state={receivedState} title="Payment received" detail={receivedState === 'done' ? 'Added to your balance' : undefined} />
          <Step
            state={betState}
            title={betState === 'done' ? 'Bet placed' : betState === 'failed' ? 'Bet not placed' : 'Placing your bet'}
            detail={betState === 'failed' ? error ?? undefined : undefined}
          />
        </ol>
        <p role="status" aria-live="polite" className="sr-only">
          {phase === 'paying'
            ? 'Waiting for payment approval'
            : phase === 'placing'
              ? 'Payment received. Placing your bet'
              : phase === 'done'
                ? 'Bet placed'
                : `Bet not placed. ${error ?? ''}`}
        </p>
        {phase === 'betFailed' && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              Your {formatMoney(amount)} is safe in your balance. You can try again or change your bet.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" className="h-11 font-bold" onClick={() => setPhase('form')}>
                Change bet
              </Button>
              <Button className="h-11 font-extrabold" onClick={placeBet}>
                Try again
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3">
      <p className="text-sm font-bold">You need {formatMoney(shortfall)} more. Top up and place in one step.</p>
      <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Mobile money provider">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={method === p.id}
            onClick={() => setMethod(p.id)}
            className={cn(
              'rounded-md py-2 text-xs font-bold',
              method === p.id ? 'bg-brand text-foreground' : 'bg-background text-muted-foreground',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-xs font-semibold text-muted-foreground">
        Mobile number
        <span className="flex h-10 items-center rounded-lg border border-input bg-background">
          <span className="px-3 text-sm font-bold text-muted-foreground">+237</span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="6XX XXX XXX"
            maxLength={9}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
            className="h-full min-w-0 flex-1 bg-transparent pr-3 text-base font-bold text-foreground outline-none"
          />
        </span>
      </label>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
      <Button onClick={pay} disabled={!phoneValid} className="h-11 w-full gap-2 font-extrabold">
        <Smartphone className="size-4" aria-hidden="true" />
        {`Pay ${formatMoney(topUpAmount)} & place bet`}
      </Button>
    </div>
  )
}

function Step({ state, title, detail }: { state: StepState; title: string; detail?: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full',
          state === 'done' && 'bg-success text-background',
          state === 'failed' && 'bg-destructive text-foreground',
          state === 'active' && 'text-primary',
          state === 'todo' && 'border border-border',
        )}
        aria-hidden="true"
      >
        {state === 'done' && <Check className="size-3.5" strokeWidth={3} />}
        {state === 'failed' && <X className="size-3.5" strokeWidth={3} />}
        {state === 'active' && <Loader2 className="size-5 animate-spin" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={cn('text-sm font-bold', state === 'todo' && 'text-muted-foreground')}>{title}</span>
        {detail && (
          <span className={cn('text-xs', state === 'failed' ? 'text-destructive' : 'text-muted-foreground')}>
            {detail}
          </span>
        )}
      </span>
    </li>
  )
}
