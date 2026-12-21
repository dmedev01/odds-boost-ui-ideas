import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { CalendarClock, ShieldCheck, Trophy } from 'lucide-react'
import { availabilityLabel, priceLabel } from '@/components/lotteries/lottery-tile'
import { BackButton } from '@/components/site/back-button'
import { LotteryBuy } from '@/components/lotteries/lottery-buy'
import { getLotteryGame } from '@/lib/lottery/catalogue'
import { isInstantGame, isLiveGame, NUMBER_RULES, stakeOptions } from '@/lib/lottery/games'
import { isTestService } from '@/lib/lottery/player'
import { getUserId } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'

type Props = { params: Promise<{ code: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const game = await getLotteryGame(decodeURIComponent(code))
  return { title: game ? `${game.name} · Lotteries` : 'Lotteries' }
}

export default async function LotteryGamePage({ params }: Props) {
  if (!isProductEnabled('lotteries')) notFound()
  const { code } = await params
  const [game, userId] = await Promise.all([getLotteryGame(decodeURIComponent(code)), getUserId()])
  if (!game) notFound()

  const price = priceLabel(game)
  const status = availabilityLabel(game)

  return (
    <div className="flex flex-col gap-4">
      <BackButton />
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-brand md:aspect-square md:w-72">
          <Image
            src={game.image}
            alt={game.imageAlt}
            fill
            priority
            unoptimized={game.image.startsWith('http')}
            sizes="(min-width: 768px) 288px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-balance text-2xl font-black">{game.name}</h1>
            <p className="text-pretty leading-relaxed text-muted-foreground">{game.description}</p>
          </div>

          <dl className="flex flex-col divide-y divide-border rounded-xl bg-surface ring-1 ring-border">
            <Row icon={<Trophy className="size-4" aria-hidden="true" />} label="Prize" value={game.prizeSummary} />
            <Row icon={<CalendarClock className="size-4" aria-hidden="true" />} label="When" value={`${game.scheduleSummary} (Cameroon time)`} />
            <Row icon={<ShieldCheck className="size-4" aria-hidden="true" />} label="Who can play" value={game.eligibilitySummary} />
          </dl>

          {game.directEntryAllowed && game.availability === 'OPEN' && !isLiveGame(game) ? (
            <LotteryBuy
              gameCode={game.code}
              stakes={stakeOptions(game.stake)}
              numberRule={NUMBER_RULES[game.code] ?? null}
              instant={isInstantGame(game)}
              loggedIn={Boolean(userId)}
              testService={isTestService()}
            />
          ) : game.directEntryAllowed ? (
            <div className="flex flex-col gap-2 rounded-xl bg-surface p-4 ring-1 ring-border">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-muted-foreground">Ticket</span>
                <span className="text-xl font-black tabular-nums">{price}</span>
              </div>
              <p className="flex h-12 items-center justify-center rounded-xl bg-surface-2 font-extrabold text-muted-foreground">
                {status ?? 'Live play opens soon'}
              </p>
            </div>
          ) : (
            <p className="rounded-xl bg-surface p-4 text-sm leading-relaxed ring-1 ring-border">
              There is no ticket to buy for this game. You take part automatically with eligible lottery tickets.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3">
      <span className="mt-0.5 text-primary">{icon}</span>
      <dt className="w-24 shrink-0 text-sm font-bold text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 text-pretty text-sm font-semibold leading-relaxed">{value}</dd>
    </div>
  )
}
