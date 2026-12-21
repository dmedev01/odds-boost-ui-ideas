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

export function LotteryTile({
  game,
  className,
  selected = false,
  onSelect,
}: {
  game: LotteryGame
  className?: string
  selected?: boolean
  onSelect?: (game: LotteryGame) => void
}) {
  const status = availabilityLabel(game)
  const price = priceLabel(game)
  const classes = cn(
    'group flex w-full flex-col overflow-hidden rounded-xl bg-surface text-left ring-1 transition-colors hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
    selected ? 'ring-2 ring-primary' : 'ring-border',
    className,
  )
  const body = (
    <>
      <TileBody game={game} status={status} price={price} />
    </>
  )
  if (onSelect) {
    return (
      <button type="button" aria-pressed={selected} onClick={() => onSelect(game)} className={classes}>
        {body}
      </button>
    )
  }
  return (
    <Link href={`/lotteries/${encodeURIComponent(game.code)}`} className={classes}>
      {body}
    </Link>
  )
}

function TileBody({ game, status, price }: { game: LotteryGame; status: string | null; price: string | null }) {
  return (
    <>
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
    </>
  )
}
