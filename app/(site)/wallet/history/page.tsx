import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDownLeft, ArrowUpRight, Ticket, Trophy } from 'lucide-react'
import { WalletTabs } from '@/components/v4/wallet-tabs'
import { Notice, Panel, StateSwitcher, pickState, type StatePageProps } from '@/components/v4/ui-states'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Wallet history' }

const STATES = [
  { id: 'transactions', label: 'Transactions', uc: 'PAY-011' },
  { id: 'transactions-empty', label: 'No results', uc: 'PAY-011' },
  { id: 'statement', label: 'Statement', uc: 'PAY-012' },
  { id: 'balance-push', label: 'Balance pushed', uc: 'PAY-013' },
] as const

type TxStatus = 'Completed' | 'Pending' | 'Failed'

const TX: { day: string; time: string; ref: string; type: 'Deposit' | 'Withdrawal'; method: string; amount: number; status: TxStatus }[] = [
  { day: 'Today', time: '17:53', ref: '16123165215728695448774375953848', type: 'Deposit', method: 'MTN Mobile Money', amount: 10000, status: 'Completed' },
  { day: 'Today', time: '12:10', ref: 'WD-20931', type: 'Withdrawal', method: 'Orange Money', amount: -5000, status: 'Pending' },
  { day: '25 Nov', time: '19:02', ref: 'DP-88107', type: 'Deposit', method: 'Paytus', amount: 10000, status: 'Failed' },
  { day: '23 Nov', time: '09:44', ref: 'WD-20788', type: 'Withdrawal', method: 'Bank transfer', amount: -20000, status: 'Completed' },
]

const STATEMENT: { day: string; time: string; label: string; detail: string; kind: 'deposit' | 'withdrawal' | 'bet' | 'win'; amount: number; balance: number }[] = [
  { day: 'Today', time: '14:38', label: 'Deposit', detail: 'MTN Mobile Money', kind: 'deposit', amount: 5000, balance: 17170 },
  { day: 'Today', time: '13:05', label: 'Bet won', detail: 'Sports · Multiple (3) · Ticket 7G2KQ', kind: 'win', amount: 8320, balance: 12170 },
  { day: 'Today', time: '12:47', label: 'Bet placed', detail: 'Virtuals · Aviator (Spribe) · Round 3 918 233', kind: 'bet', amount: -500, balance: 3850 },
  { day: 'Today', time: '12:42', label: 'Cashed out at 2.35×', detail: 'Virtuals · Aviator (Spribe) · Round 3 918 204', kind: 'win', amount: 2350, balance: 4350 },
  { day: 'Today', time: '12:41', label: 'Bet placed', detail: 'Virtuals · Aviator (Spribe) · Round 3 918 204', kind: 'bet', amount: -1000, balance: 2000 },
  { day: 'Today', time: '12:10', label: 'Withdrawal', detail: 'Orange Money', kind: 'withdrawal', amount: -5000, balance: 3000 },
  { day: 'Today', time: '11:47', label: 'Bet placed', detail: 'Sports · Multiple (3) · Ticket 7G2KQ', kind: 'bet', amount: -2000, balance: 8000 },
]

const STATUS_CLS: Record<TxStatus, string> = {
  Completed: 'bg-success/15 text-success',
  Pending: 'bg-primary/15 text-primary',
  Failed: 'bg-destructive/15 text-destructive',
}

const KIND_ICON = { deposit: ArrowDownLeft, withdrawal: ArrowUpRight, bet: Ticket, win: Trophy }

function signed(amount: number) {
  return `${amount > 0 ? '+' : ''}${formatMoney(amount)}`
}

function groupByDay<T extends { day: string }>(rows: T[]) {
  const groups: { day: string; rows: T[] }[] = []
  for (const row of rows) {
    const last = groups.at(-1)
    if (last?.day === row.day) last.rows.push(row)
    else groups.push({ day: row.day, rows: [row] })
  }
  return groups
}

const fieldCls =
  'h-11 w-full min-w-0 rounded-lg bg-surface-2 px-2 text-sm sm:px-3 font-semibold text-foreground ring-1 ring-border outline-none focus:ring-2 focus:ring-primary'

export default async function HistoryPage({ searchParams }: StatePageProps) {
  const { state: requested } = await searchParams
  const state = pickState(STATES, requested).id
  const statement = state === 'statement'

  return (
    <div className="flex flex-col gap-4">
      <StateSwitcher states={STATES} current={state} basePath="/wallet/history" />
      <WalletTabs current="history" />
      {state === 'balance-push' && (
        <Notice tone="success" title="Balance updated: 12 450 → 20 770 FCFA">
          Ticket 7G2KQ settled as won. The header balance updated without a reload.
        </Notice>
      )}
      <Panel className="p-4 md:p-5">
        <h2 className="sr-only">{statement ? 'Wallet statement' : 'Transactions'}</h2>
        <nav aria-label="History view" className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1">
          {[
            { label: 'Transactions', href: '/wallet/history', active: !statement },
            { label: 'Statement', href: '/wallet/history?state=statement', active: statement },
          ].map((t) => (
            <Link
              key={t.label}
              href={t.href}
              aria-current={t.active ? 'page' : undefined}
              className={cn(
                'flex h-10 items-center justify-center rounded-md text-sm font-extrabold',
                t.active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          {statement
            ? 'Every movement on your balance, including bets and winnings.'
            : 'Your deposits and withdrawals.'}
        </p>

        <form action="/wallet/history" className="grid grid-cols-2 gap-x-2 gap-y-3">
          {statement && <input type="hidden" name="state" value="statement" />}
          <label className="flex min-w-0 flex-col gap-1 text-xs font-bold text-muted-foreground">
            From
            <input type="date" name="from" defaultValue="2026-11-01" className={fieldCls} />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-bold text-muted-foreground">
            To
            <input type="date" name="to" defaultValue="2026-11-26" className={fieldCls} />
          </label>
          {!statement && (
            <label className="flex min-w-0 flex-col gap-1 text-xs font-bold text-muted-foreground">
              Type
              <select name="type" className={fieldCls}>
                <option>All types</option>
                <option>Deposits</option>
                <option>Withdrawals</option>
              </select>
            </label>
          )}
          <button
            type="submit"
            className={cn(
              'h-11 self-end rounded-lg bg-surface-2 px-4 text-sm font-extrabold text-foreground ring-1 ring-border hover:bg-surface-2/70',
              statement && 'col-span-2',
            )}
          >
            Apply
          </button>
        </form>

        {state === 'transactions-empty' ? (
          <Notice tone="info" title="No transactions in this period">Try a wider date range.</Notice>
        ) : statement ? (
          <div className="flex flex-col gap-4">
            {groupByDay(STATEMENT).map((g) => (
              <section key={g.day} aria-label={g.day} className="flex flex-col">
                <h3 className="pb-1 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{g.day}</h3>
                <ul className="flex flex-col divide-y divide-border">
                  {g.rows.map((s) => {
                    const Icon = KIND_ICON[s.kind]
                    return (
                      <li key={s.time + s.label} className="flex items-start gap-3 py-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="min-w-0 truncate text-sm font-extrabold">{s.label}</span>
                            <span
                              className={cn(
                                'shrink-0 whitespace-nowrap text-sm font-extrabold tabular-nums',
                                s.amount > 0 ? 'text-success' : 'text-foreground',
                              )}
                            >
                              {signed(s.amount)}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 text-xs font-semibold text-muted-foreground">
                            <span className="min-w-0 truncate">
                              {s.detail} · {s.time}
                            </span>
                          </div>
                          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            Balance after: <span className="text-foreground">{formatMoney(s.balance)}</span>
                          </span>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {groupByDay(TX).map((g) => (
              <section key={g.day} aria-label={g.day} className="flex flex-col">
                <h3 className="pb-1 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{g.day}</h3>
                <ul className="flex flex-col divide-y divide-border">
                  {g.rows.map((t) => {
                    const Icon = t.type === 'Deposit' ? ArrowDownLeft : ArrowUpRight
                    return (
                      <li key={t.ref} className="flex items-start gap-3 py-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="min-w-0 truncate text-sm font-extrabold">{t.type}</span>
                            <span
                              className={cn(
                                'shrink-0 whitespace-nowrap text-sm font-extrabold tabular-nums',
                                t.status === 'Failed'
                                  ? 'text-muted-foreground line-through'
                                  : t.amount > 0
                                    ? 'text-success'
                                    : 'text-foreground',
                              )}
                            >
                              {signed(t.amount)}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-muted-foreground">
                            {t.method} · {t.time}
                          </span>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
                            <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold', STATUS_CLS[t.status])}>
                              {t.status}
                            </span>
                            <span className="min-w-0 break-all font-mono text-xs text-muted-foreground">
                              <span className="font-sans font-semibold">Ref </span>
                              {t.ref}
                            </span>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
