'use client'

import { useTransition } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { BET_PERIODS, BET_PRODUCTS, BET_STATUSES, type BetFilters as Filters, hasActiveFilters } from '@/lib/bet-filters'
import { cn } from '@/lib/utils'

const selectClass =
  'h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function BetFilters({ filters, count }: { filters: Filters; count: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch }
    if (next.period !== 'custom') {
      next.from = undefined
      next.to = undefined
    }
    const params = new URLSearchParams()
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, v)
    const qs = params.toString()
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }))
  }

  const active = hasActiveFilters(filters)

  return (
    <section aria-label="Filter bets" className="flex flex-col gap-3">
      <div role="group" aria-label="Product" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {[{ value: undefined, label: 'All' }, ...BET_PRODUCTS].map((p) => {
          const selected = filters.product === p.value
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ product: p.value })}
              className={cn(
                'h-9 shrink-0 rounded-full px-4 text-sm font-bold transition-colors',
                selected ? 'bg-brand text-brand-foreground' : 'bg-surface text-muted-foreground hover:text-foreground',
              )}
            >
              {p.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-bold text-muted-foreground">Date</span>
          <select
            className={selectClass}
            value={filters.period ?? ''}
            onChange={(e) => update({ period: (e.target.value || undefined) as Filters['period'] })}
          >
            <option value="">All dates</option>
            {BET_PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-bold text-muted-foreground">Status</span>
          <select
            className={selectClass}
            value={filters.status ?? ''}
            onChange={(e) => update({ status: (e.target.value || undefined) as Filters['status'] })}
          >
            <option value="">All statuses</option>
            {BET_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      {filters.period === 'custom' && (
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold text-muted-foreground">From</span>
            <input
              type="date"
              className={selectClass}
              value={filters.from ?? ''}
              max={filters.to}
              onChange={(e) => update({ from: e.target.value || undefined })}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold text-muted-foreground">To</span>
            <input
              type="date"
              className={selectClass}
              value={filters.to ?? ''}
              min={filters.from}
              onChange={(e) => update({ to: e.target.value || undefined })}
            />
          </label>
        </div>
      )}

      <div className="flex min-h-9 items-center justify-between gap-2 text-sm">
        <p aria-live="polite" className={cn('text-muted-foreground', pending && 'opacity-60')}>
          {pending ? 'Updating…' : `${count} ${count === 1 ? 'bet' : 'bets'}`}
        </p>
        {active && (
          <button
            type="button"
            onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))}
            className="flex h-9 items-center gap-1 rounded-full px-3 font-bold text-foreground hover:bg-surface"
          >
            <X className="size-4" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>
    </section>
  )
}
