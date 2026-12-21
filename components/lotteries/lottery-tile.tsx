import Link from 'next/link'
import { LiteImage } from '@/components/lite/lite-mode'
import { formatMoney } from '@/lib/format'
import { hasStakeChoice, lowestStake, type LotteryAvailability, type LotteryGame } from '@/lib/lottery/games'
import { cn } from '@/lib/utils'

const AVAILABILITY_LABEL: Partial<Record<LotteryAvailability, string>> = {
  CLOSED: 'Sales closed',
  PAUSED: 'Paused',
  SOLD_OUT: 'Sold out',
}

export function priceLabel(game: LotteryGame) {
  const price = lowestStake(game.stake)
  if (price === null) return null
  return hasStakeChoice(game.stake) ? `From ${formatMoney(price)}` : formatMoney(price)
}

export function availabilityLabel(game: LotteryGame) {
  return AVAILABILITY_LABEL[game.availability] ?? null
}

export function LotteryTile({ game, className }: { game: LotteryGame; className?: string }) {
  const status = availabilityLabel(game)
  const price = priceLabel(game)
  return (
    <Link
      href={`/lotteries/${encodeURIComponent(game.code)}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl bg-surface ring-1 ring-border transition-colors hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-brand">
        <LiteImage
          kb={60}
          src={game.image}
          alt={game.imageAlt}
          fill
          unoptimized={game.image.startsWith('http')}
          sizes="(min-width: 1024px) 200px, 45vw"
          className={cn('object-cover transition-transform duration-300 group-hover:scale-105', status && 'opacity-50')}
        />
        {status && (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-extrabold">{status}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <span className="truncate text-sm font-extrabold">{game.name}</span>
        <span className="line-clamp-2 text-xs font-bold leading-snug text-primary">{game.prizeSummary}</span>
        <span className="truncate text-xs font-semibold text-muted-foreground">{game.scheduleSummary}</span>
        {price && <span className="mt-auto pt-1 text-sm font-black tabular-nums">{price}</span>}
      </div>
    </Link>
  )
}
