import Link from 'next/link'
import { ChevronLeft, Clock, Gift, Plane, Ticket, type LucideIcon } from 'lucide-react'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'
import { DefinitionRows, PrimaryButton } from './ui-states'

type ActiveBonus = {
  id: string
  kind: string
  name: string
  icon: LucideIcon
  amount: number
  howItWorks: string
  expires: string
  expiresSoon?: boolean
  wagering?: { done: number; target: number }
  cta: { label: string; href: string }
  terms: [string, string][]
}

type HistoryEntry = {
  name: string
  detail: string
  amount: number
  status: 'credited' | 'used' | 'expired'
}

const ACTIVE: ActiveBonus[] = [
  {
    id: 'avia-christmas',
    kind: 'Casino · Daily login',
    name: 'Avia Master Christmas bonus',
    icon: Plane,
    amount: 500,
    howItWorks: 'Log in once a day until 24 Dec to get a free-play credit on Avia Master. Each credit lasts 24 hours.',
    expires: 'Tomorrow, 5 Dec 00:00',
    expiresSoon: true,
    cta: { label: 'Play Avia Master', href: '/virtuals' },
    terms: [
      ['Game', 'Avia Master only'],
      ['Credit per login', '500 FCFA'],
      ['Campaign ends', '24 Dec 2026'],
      ['Winnings', 'Paid as cash'],
    ],
  },
  {
    id: 'free-bet',
    kind: 'Sports · Free bet',
    name: 'Free bet',
    icon: Ticket,
    amount: 2000,
    howItWorks: 'Use it as the stake on a multiple with 3 or more selections at odds of 1.50 or higher each.',
    expires: '20 Dec 2026',
    cta: { label: 'Use in bet slip', href: '/sports' },
    terms: [
      ['Bet type', 'Multiple'],
      ['Minimum selections', '3'],
      ['Minimum odds per selection', '1.50'],
      ['Stake returned', 'No, winnings only'],
    ],
  },
  {
    id: 'welcome',
    kind: 'Sports · Welcome',
    name: 'Welcome bonus',
    icon: Gift,
    amount: 5000,
    howItWorks: 'Bet 25 000 FCFA of your own money to turn this bonus into cash you can withdraw.',
    expires: '31 Dec 2026',
    wagering: { done: 12000, target: 25000 },
    cta: { label: 'Find a bet', href: '/sports' },
    terms: [
      ['Counts toward wagering', 'Multiples, odds 1.50+ per pick'],
      ['Minimum selections', '3'],
    ],
  },
]

const HISTORY: { day: string; entries: HistoryEntry[] }[] = [
  {
    day: 'Today · 4 Dec',
    entries: [{ name: 'Avia Master Christmas bonus', detail: 'Login credit · expires 5 Dec', amount: 500, status: 'credited' }],
  },
  {
    day: '3 Dec',
    entries: [
      { name: 'Avia Master Christmas bonus', detail: 'Played on Avia Master', amount: 500, status: 'used' },
      { name: 'Avia Master Christmas bonus', detail: 'Login credit', amount: 500, status: 'credited' },
    ],
  },
  {
    day: '2 Dec',
    entries: [{ name: 'Avia Master Christmas bonus', detail: 'Not played within 24 hours', amount: 500, status: 'expired' }],
  },
  {
    day: '25 Nov',
    entries: [{ name: 'Free bet', detail: 'Used on multiple #48213', amount: 2000, status: 'used' }],
  },
  {
    day: '22 Nov',
    entries: [{ name: 'Welcome bonus', detail: 'Credited after first deposit', amount: 5000, status: 'credited' }],
  },
]

const STATUS = {
  credited: { label: 'Credited', sign: '+', badge: 'bg-success/15 text-success', amount: 'text-success' },
  used: { label: 'Used', sign: '−', badge: 'bg-surface-2 text-muted-foreground', amount: 'text-foreground' },
  expired: { label: 'Expired', sign: '', badge: 'bg-destructive/15 text-destructive', amount: 'text-muted-foreground line-through' },
} as const

export function BonusBalance({ expanded, tab }: { expanded: boolean; tab: 'active' | 'history' }) {
  const total = ACTIVE.reduce((sum, b) => sum + b.amount, 0)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <header className="flex flex-col gap-2">
        <Link
          href="/account"
          className="-ml-1 flex min-h-11 items-center gap-1 self-start pr-2 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          Account
        </Link>
        <h1 className="text-2xl font-black">My bonuses</h1>
      </header>

      <section aria-label="Bonus balance" className="flex flex-col gap-1 rounded-xl bg-brand p-4 text-foreground">
        <p className="text-sm font-bold">Bonus balance</p>
        <p className="text-3xl font-black tabular-nums">{formatMoney(total)}</p>
        <p className="text-sm leading-relaxed text-foreground/80">
          Separate from your cash. It can only be used as described on each bonus and can&apos;t be withdrawn.
        </p>
      </section>

      <nav aria-label="Bonus views" className="grid grid-cols-2 gap-1 rounded-lg bg-surface p-1">
        {(
          [
            ['active', `Active (${ACTIVE.length})`],
            ['history', 'History'],
          ] as const
        ).map(([id, label]) => (
          <Link
            key={id}
            href={id === 'active' ? '/account/bonuses' : '/account/bonuses?tab=history'}
            aria-current={tab === id ? 'page' : undefined}
            className={cn(
              'flex min-h-10 items-center justify-center rounded-md text-sm font-bold',
              tab === id ? 'bg-surface-2 text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      {tab === 'active' ? (
        <ul className="flex flex-col gap-3">
          {ACTIVE.map((bonus) => (
            <li key={bonus.id}>
              <BonusCard bonus={bonus} open={expanded && bonus.id === 'free-bet'} />
            </li>
          ))}
        </ul>
      ) : (
        <History />
      )}
    </div>
  )
}

function BonusCard({ bonus, open }: { bonus: ActiveBonus; open: boolean }) {
  const Icon = bonus.icon
  const percent = bonus.wagering ? Math.round((bonus.wagering.done / bonus.wagering.target) * 100) : 0

  return (
    <article id={bonus.id} aria-labelledby={`${bonus.id}-name`} className="flex scroll-mt-28 flex-col gap-3 rounded-xl bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary" aria-hidden="true">
          <Icon className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-xs font-semibold text-muted-foreground">{bonus.kind}</p>
          <h2 id={`${bonus.id}-name`} className="text-pretty font-extrabold leading-snug">
            {bonus.name}
          </h2>
        </div>
        <p className="shrink-0 text-lg font-black tabular-nums">{formatMoney(bonus.amount)}</p>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">{bonus.howItWorks}</p>

      {bonus.wagering && (
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between gap-2 text-xs font-bold">
            <span>Wagering progress</span>
            <span className="tabular-nums">
              {formatMoney(bonus.wagering.done)} / {formatMoney(bonus.wagering.target)}
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Wagering progress"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <p className={cn('flex items-center gap-1.5 text-xs font-bold', bonus.expiresSoon ? 'text-primary' : 'text-muted-foreground')}>
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        Expires {bonus.expires}
      </p>

      <PrimaryButton href={bonus.cta.href} className="w-full">
        {bonus.cta.label}
      </PrimaryButton>

      <details key={String(open)} open={open} className="group rounded-lg bg-surface-2 px-3">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold">Terms</summary>
        <div className="pb-3">
          <DefinitionRows rows={bonus.terms} />
        </div>
      </details>
    </article>
  )
}

function History() {
  return (
    <section aria-labelledby="bonus-history-title" className="flex flex-col gap-3 rounded-xl bg-surface p-4">
      <header className="flex items-baseline justify-between gap-2">
        <h2 id="bonus-history-title" className="font-extrabold">
          Last 30 days
        </h2>
        <p className="text-xs text-muted-foreground">Newest first</p>
      </header>
      {HISTORY.map((group) => (
        <div key={group.day} className="flex flex-col">
          <h3 className="pb-1 text-xs font-bold text-muted-foreground">{group.day}</h3>
          <ul className="flex flex-col divide-y divide-border">
            {group.entries.map((entry, i) => {
              const s = STATUS[entry.status]
              return (
                <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-bold">{entry.name}</span>
                    <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn('rounded px-1.5 py-0.5 font-bold', s.badge)}>{s.label}</span>
                      {entry.detail}
                    </span>
                  </span>
                  <span className={cn('shrink-0 text-sm font-black tabular-nums', s.amount)}>
                    {s.sign}
                    {formatMoney(entry.amount)}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}
