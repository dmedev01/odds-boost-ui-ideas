'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bell, UserRound } from 'lucide-react'
import { BonusMessage } from './bonus-message'

const PICKS = [
  { pick: 'Arsenal to win', match: 'Man United vs Arsenal', odds: 2.1 },
  { pick: 'Over 2.5 goals', match: 'Coton Sport vs Canon Yaoundé', odds: 1.85 },
  { pick: 'Real Madrid to win', match: 'Real Madrid vs Sevilla', odds: 1.6 },
]
const MIN_PICKS = 3
const MIN_ODDS = 1.5
const FREE_BET = 2000

function Step({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return <section className="flex flex-col gap-3 rounded-xl bg-surface p-4 md:p-5">
    <header className="flex flex-col gap-1">
      <h2 className="text-lg font-black text-foreground">{title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{note}</p>
    </header>
    {children}
  </section>
}

function HeaderDot() {
  const [unseen, setUnseen] = useState(true)
  return <div className="flex flex-col gap-2">
    <div className="flex items-center justify-end gap-1 rounded-lg bg-background px-2 py-1">
      <span className="flex size-11 items-center justify-center text-muted-foreground"><Bell className="size-5" aria-hidden="true" /><span className="sr-only">Notifications</span></span>
      <button type="button" onClick={() => setUnseen(false)} aria-label={unseen ? 'My account, 1 new bonus' : 'My account'} className="relative flex size-11 items-center justify-center rounded-lg text-foreground">
        <UserRound className="size-5" aria-hidden="true" />
        {unseen && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-primary ring-2 ring-background" aria-hidden="true" />}
      </button>
    </div>
    <p className="text-sm text-muted-foreground" aria-live="polite">{unseen ? 'Tap the account icon to open My Bonuses. The dot clears once seen.' : 'Seen. The dot is cleared.'}</p>
    {!unseen && <button type="button" onClick={() => setUnseen(true)} className="min-h-11 self-start rounded-lg bg-surface-2 px-4 text-sm font-bold text-foreground">Reset (preview)</button>}
  </div>
}

function SlipToggle() {
  const [count, setCount] = useState(2)
  const [useFreeBet, setUseFreeBet] = useState(false)
  const picks = PICKS.slice(0, count)
  const qualifies = picks.length >= MIN_PICKS && picks.every(p => p.odds >= MIN_ODDS)
  const totalOdds = picks.reduce((acc, p) => acc * p.odds, 1)
  const missing = MIN_PICKS - picks.length

  return <div className="flex flex-col gap-3">
    <div role="group" aria-label="Sample slip size" className="flex gap-2">
      {[2, 3].map(n => <button key={n} type="button" aria-pressed={count === n} onClick={() => { setCount(n); if (n < MIN_PICKS) setUseFreeBet(false) }} className="min-h-11 rounded-lg bg-surface-2 px-4 text-sm font-bold text-foreground aria-pressed:bg-brand">{n} selections</button>)}
    </div>
    <ul className="flex flex-col divide-y divide-border rounded-lg bg-surface-2 px-3">
      {picks.map(p => <li key={p.pick} className="flex items-center justify-between gap-3 py-2.5 text-sm">
        <span className="flex min-w-0 flex-col"><span className="font-bold text-foreground">{p.pick}</span><span className="truncate text-muted-foreground">{p.match}</span></span>
        <span className="font-bold tabular-nums text-foreground">{p.odds.toFixed(2)}</span>
      </li>)}
    </ul>

    {qualifies ? (
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2 text-sm ring-1 ring-primary/60">
        <span className="flex flex-col"><span className="font-bold text-foreground">Use free bet ({FREE_BET.toLocaleString('en-US')} FCFA)</span><span className="text-muted-foreground">Expires 30 Nov 2026</span></span>
        <input type="checkbox" role="switch" checked={useFreeBet} onChange={e => setUseFreeBet(e.target.checked)} className="size-5 accent-primary" />
      </label>
    ) : (
      <p className="rounded-lg bg-surface-2 px-3 py-2.5 text-sm text-muted-foreground">
        Add {missing} more selection{missing === 1 ? '' : 's'} (odds {MIN_ODDS.toFixed(2)}+) to use your {FREE_BET.toLocaleString('en-US')} FCFA free bet.
      </p>
    )}

    <dl className="flex flex-col gap-1 text-sm">
      <div className="flex justify-between"><dt className="text-muted-foreground">Total odds</dt><dd className="font-bold tabular-nums text-foreground">{totalOdds.toFixed(2)}</dd></div>
      <div className="flex justify-between"><dt className="text-muted-foreground">Stake</dt><dd className="font-bold tabular-nums text-foreground">{useFreeBet ? `${FREE_BET.toLocaleString('en-US')} FCFA free bet` : '1,000 FCFA from cash'}</dd></div>
    </dl>
    <p className="text-xs text-muted-foreground">Sample slip. No bet is placed.</p>
  </div>
}

export function BonusNotices() {
  const [variant, setVariant] = useState<'new' | 'expiring'>('new')
  return <div className="flex flex-col gap-4">
    <Step title="1. Banner when they come back" note="Shown once on Home, under the header. It doesn't cover the page and doesn't come back after it's closed or opened.">
      <div role="group" aria-label="Banner message" className="flex flex-wrap gap-2">
        {([['new', 'New bonus'], ['expiring', 'Expires tomorrow']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={variant === id} onClick={() => setVariant(id)} className="min-h-11 rounded-lg bg-surface-2 px-4 text-sm font-bold text-foreground aria-pressed:bg-brand">{label}</button>)}
      </div>
      <BonusMessage key={variant} variant={variant} />
    </Step>
    <Step title="2. Dot on the account icon" note="Stays until they open My Bonuses, so a missed banner is still findable.">
      <HeaderDot />
    </Step>
    <Step title="3. In the betslip" note="The free bet is offered where it can be used. If the slip doesn't qualify yet, one line says what's missing.">
      <SlipToggle />
    </Step>
    <Link href="/account/bonuses" className="min-h-11 self-start rounded-lg px-1 py-3 text-sm font-bold text-primary underline underline-offset-4">Open My Bonuses</Link>
  </div>
}
