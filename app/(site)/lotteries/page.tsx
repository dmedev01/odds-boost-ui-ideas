import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LotteryLobby } from '@/components/lotteries/lottery-lobby'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { PromoSlot } from '@/components/site/promo-slot'
import { getLotteryGames } from '@/lib/lottery/catalogue'
import { LOTTERY_GROUPS, type LotteryGroup } from '@/lib/lottery/games'
import { isTestService } from '@/lib/lottery/player'
import { getUserId } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'Lotteries' }

export default async function LotteriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!isProductEnabled('lotteries')) notFound()
  const [params, catalogue, userId] = await Promise.all([searchParams, getLotteryGames(), getUserId()])
  const type = LOTTERY_GROUPS.find((g) => g.id === params.type)?.id ?? null
  const query = typeof params.q === 'string' ? params.q.slice(0, 60) : ''
  const initialGame = typeof params.game === 'string' ? params.game : null

  return (
    <div className="flex flex-col gap-4">
      <LotteryTabs active="games" />
      {catalogue.ok ? (
        <LotteryLobby
          games={catalogue.games}
          initialGroup={type as LotteryGroup | null}
          initialQuery={query}
          initialGame={initialGame}
          loggedIn={Boolean(userId)}
          testService={isTestService()}
        />
      ) : (
        <div role="status" className="rounded-xl bg-surface p-6 text-center">
          <p className="font-extrabold">Lottery games are unavailable right now</p>
          <p className="mt-1 text-sm text-muted-foreground">Please try again in a few minutes. Your tickets and balance are not affected.</p>
        </div>
      )}
      <PromoSlot placement="lotteries" />
      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
        21+ · Draw times are Cameroon time · Prizes and rules are set by each game · Play responsibly
      </p>
    </div>
  )
}
