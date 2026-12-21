import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LotteryLinkList } from '@/components/lotteries/lottery-link-list'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { getLotteryGames } from '@/lib/lottery/catalogue'
import { groupOf } from '@/lib/lottery/games'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'Lottery jackpots & rewards' }

export default async function LotteryRewardsPage() {
  if (!isProductEnabled('lotteries')) notFound()
  const catalogue = await getLotteryGames()
  const games = catalogue.ok ? catalogue.games : []
  const jackpots = games.filter((g) => groupOf(g) !== null && /jackpot/i.test(g.prizeSummary))
  const rewards = games.filter((g) => groupOf(g) === null)

  return (
    <div className="flex flex-col gap-4">
      <LotteryTabs active="rewards" />
      {!catalogue.ok ? (
        <p role="status" className="rounded-xl bg-surface p-6 text-center font-bold ring-1 ring-border">
          Jackpots and rewards are unavailable right now. Please try again in a few minutes.
        </p>
      ) : (
        <>
          {jackpots.length > 0 && (
            <section aria-labelledby="lot-jackpots" className="flex flex-col gap-2.5">
              <h2 id="lot-jackpots" className="text-base font-black">
                Jackpots
              </h2>
              <LotteryLinkList games={jackpots} detail={(g) => `${g.prizeSummary} · ${g.scheduleSummary}`} />
            </section>
          )}
          {rewards.length > 0 && (
            <section aria-labelledby="lot-rewards" className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-0.5">
                <h2 id="lot-rewards" className="text-base font-black">
                  Earned with your tickets
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  These are not sold as tickets. You take part automatically when you buy an eligible lottery ticket.
                </p>
              </div>
              <LotteryLinkList games={rewards} detail={(g) => g.description} />
            </section>
          )}
          {jackpots.length === 0 && rewards.length === 0 && (
            <p role="status" className="rounded-xl bg-surface p-6 text-center font-bold ring-1 ring-border">
              No jackpots or rewards are running right now.
            </p>
          )}
        </>
      )}
    </div>
  )
}
