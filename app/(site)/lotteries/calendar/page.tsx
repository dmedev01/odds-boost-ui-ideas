import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { availabilityLabel, priceLabel } from '@/components/lotteries/lottery-tile'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { getLotteryGames } from '@/lib/lottery/catalogue'
import { LOTTERY_GROUPS, groupOf } from '@/lib/lottery/games'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'Lottery calendar' }

export default async function LotteryCalendarPage() {
  if (!isProductEnabled('lotteries')) notFound()
  const catalogue = await getLotteryGames()
  const games = catalogue.ok ? catalogue.games : []
  const sections = LOTTERY_GROUPS.map((g) => ({ ...g, games: games.filter((game) => groupOf(game) === g.id) })).filter(
    (s) => s.games.length > 0,
  )

  return (
    <div className="flex flex-col gap-4">
      <LotteryTabs active="calendar" />
      <p className="text-sm leading-relaxed text-muted-foreground">
        When each game draws. All times are Cameroon time. Ticket sales close shortly before each draw.
      </p>
      {sections.length === 0 ? (
        <p role="status" className="rounded-xl bg-surface p-6 text-center font-bold ring-1 ring-border">
          {catalogue.ok ? 'No draws are scheduled right now.' : 'The lottery calendar is unavailable right now.'}
        </p>
      ) : (
        sections.map((section) => (
          <section key={section.id} aria-labelledby={`cal-${section.id}`} className="flex flex-col gap-2.5">
            <h2 id={`cal-${section.id}`} className="text-base font-black">
              {section.label}
            </h2>
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-surface ring-1 ring-border">
              {section.games.map((game) => {
                const status = availabilityLabel(game)
                const price = priceLabel(game)
                return (
                  <li key={game.code}>
                    <Link
                      href={`/lotteries?game=${encodeURIComponent(game.code)}`}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 p-3 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                    >
                      <span className="min-w-0 truncate text-sm font-extrabold">{game.name}</span>
                      <span className="text-right text-sm font-extrabold tabular-nums sm:order-last">
                        {status ?? price ?? ''}
                      </span>
                      <span className="col-span-2 text-xs leading-relaxed text-muted-foreground sm:col-span-1 sm:text-sm">
                        {game.scheduleSummary}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
