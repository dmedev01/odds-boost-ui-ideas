import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BetFilters } from '@/components/account/bet-filters'
import { BetHistory } from '@/components/account/bet-history'
import { BackButton } from '@/components/site/back-button'
import { hasActiveFilters, parseBetFilters, toBetQuery } from '@/lib/bet-filters'
import { getUserId } from '@/lib/session'
import { listBets } from '@/lib/wallet'

export const metadata: Metadata = { title: 'My bets' }

export default async function MyBetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const userId = await getUserId()
  if (!userId) redirect('/sign-in')
  const filters = parseBetFilters(await searchParams)
  const bets = await listBets(userId, toBetQuery(filters))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <BackButton fallback="/account" />
        <h1 className="text-2xl font-black">My bets</h1>
      </div>
      <BetFilters filters={filters} count={bets.length} />
      <BetHistory bets={bets} filtered={hasActiveFilters(filters)} />
      <Link href="/v4/cash-out" className="self-start py-3 text-sm font-bold underline">Preview cash out on sample tickets</Link>
      <Link href="/v4/tickets?action=repeat" className="self-start py-3 text-sm font-bold underline">Preview repeat bet on a sample ticket</Link>
    </div>
  )
}
