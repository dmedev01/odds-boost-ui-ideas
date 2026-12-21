import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { LotteryGame } from '@/lib/lottery/games'

/** A plain list of games, each row linking to its game page. */
export function LotteryLinkList({ games, detail }: { games: LotteryGame[]; detail: (game: LotteryGame) => string }) {
  return (
    <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-surface ring-1 ring-border">
      {games.map((game) => (
        <li key={game.code}>
          <Link
            href={`/lotteries/${encodeURIComponent(game.code)}`}
            className="flex items-center gap-3 p-3 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-extrabold">{game.name}</span>
              <span className="text-pretty text-xs leading-relaxed text-muted-foreground">{detail(game)}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
