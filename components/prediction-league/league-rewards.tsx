'use client'

import { useState } from 'react'
import { Check, Gift } from 'lucide-react'
import type { LeagueReward } from '@/lib/data/prediction-league'
import { cn } from '@/lib/utils'

const pts = (n: number) => n.toLocaleString('fr-FR')

export function LeagueRewards({
  spendable,
  swapsLeft,
  items,
}: {
  spendable: number
  swapsLeft: number
  items: LeagueReward[]
}) {
  const [balance, setBalance] = useState(spendable)
  const [left, setLeft] = useState(swapsLeft)
  const [swapped, setSwapped] = useState<string | null>(null)

  const swap = (item: LeagueReward) => {
    setBalance((b) => b - item.cost)
    setLeft((l) => l - 1)
    setSwapped(item.title)
  }

  return (
    <section aria-labelledby="league-rewards" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="league-rewards" className="text-base font-extrabold">
          Swap points for free bets
        </h2>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">
          {left} {left === 1 ? 'swap' : 'swaps'} left today
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No rewards are available right now.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => {
            const short = item.cost - balance
            const disabled = short > 0 || left === 0
            return (
              <li key={item.id} className="flex items-center gap-3 rounded-lg bg-surface-2 p-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-on-brand"
                >
                  <Gift className="size-4" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-bold">{item.title}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {short > 0 ? `${pts(item.cost)} pts · ${pts(short)} more needed` : `${pts(item.cost)} pts`}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => swap(item)}
                  aria-label={`Swap ${pts(item.cost)} points for ${item.title}`}
                  className={cn(
                    'h-9 shrink-0 rounded-lg px-4 text-sm font-extrabold ring-1 ring-border',
                    disabled ? 'cursor-not-allowed text-muted-foreground opacity-60' : 'text-foreground hover:bg-accent',
                  )}
                >
                  Swap
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p aria-live="polite" className="text-xs font-bold text-success empty:hidden">
        {swapped && (
          <span className="flex items-center gap-1">
            <Check className="size-3.5" aria-hidden="true" /> {swapped} added to your bonus balance.
          </span>
        )}
      </p>
      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
        Free bets go to your bonus balance. They aren&apos;t cash and can&apos;t be withdrawn. Winnings from a free bet
        are paid as normal winnings.
      </p>
    </section>
  )
}
