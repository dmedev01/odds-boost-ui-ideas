import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { TicketResult } from '@/components/lotteries/lottery-buy'
import { formatMoney } from '@/lib/format'
import { listTickets } from '@/lib/lottery/player'
import { getUserId } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'My lottery tickets' }

export default async function AccountLotteryTicketsPage() {
  if (!isProductEnabled('lotteries')) notFound()
  const userId = await getUserId()
  if (!userId) redirect('/sign-in')
  const tickets = listTickets(userId)

  return (
    <div className="flex flex-col gap-4">
      <Link href="/account" className="flex w-fit items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        My account
      </Link>
      <h1 className="text-2xl font-black">My lottery tickets</h1>
      {tickets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-surface p-6 text-center ring-1 ring-border">
          <p className="font-bold">You have no lottery tickets yet.</p>
          <Link
            href="/lotteries"
            className="flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground"
          >
            See lottery games
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {tickets.map((t) => (
            <li key={t.ticketId} className="flex flex-col gap-3 rounded-xl bg-surface p-4 ring-1 ring-border">
              <div className="flex items-baseline justify-between gap-3">
                <Link href={`/lotteries?game=${encodeURIComponent(t.gameCode)}`} className="font-extrabold hover:underline">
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
