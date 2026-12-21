import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { TicketResult } from '@/components/lotteries/lottery-buy'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { formatMoney } from '@/lib/format'
import { listTickets } from '@/lib/lottery/player'
import { getUserId } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'My lottery tickets' }

export default async function LotteryTicketsPage() {
  if (!isProductEnabled('lotteries')) notFound()
  const userId = await getUserId()
  const tickets = userId ? listTickets(userId) : []

  return (
    <div className="flex flex-col gap-4">
      <LotteryTabs active="tickets" />
      {!userId ? (
        <Empty text="Log in to see your lottery tickets." href="/sign-in" cta="Log in" />
      ) : tickets.length === 0 ? (
        <Empty text="You have no lottery tickets yet." href="/lotteries" cta="See games" />
      ) : (
        <ul className="flex flex-col gap-2">
          {tickets.map((t) => (
            <li key={t.ticketId} className="flex flex-col gap-3 rounded-xl bg-surface p-4 ring-1 ring-border">
              <div className="flex items-baseline justify-between gap-3">
                <Link href={`/lotteries/${encodeURIComponent(t.gameCode)}`} className="font-extrabold hover:underline">
                  {t.gameName}
                </Link>
                <span className="text-sm font-bold tabular-nums">{formatMoney(t.stakeXaf)}</span>
              </div>
              <TicketResult ticket={t} />
              <p className="text-xs text-muted-foreground">
                Bought {new Date(t.createdAt).toLocaleString('en-GB', { timeZone: 'Africa/Douala', dateStyle: 'medium', timeStyle: 'short' })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-surface p-6 text-center ring-1 ring-border">
      <p className="font-bold">{text}</p>
      <Link
        href={href}
        className="flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground"
      >
        {cta}
      </Link>
    </div>
  )
}
