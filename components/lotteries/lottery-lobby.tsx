'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Search } from 'lucide-react'
import { LotterySlipMobile, LotterySlipRail } from '@/components/lotteries/lottery-slip'
import { LotteryTile } from '@/components/lotteries/lottery-tile'
import { LOTTERY_GROUPS, groupOf, type LotteryGame, type LotteryGroup } from '@/lib/lottery/games'
import { cn } from '@/lib/utils'

interface Props {
  games: LotteryGame[]
  initialGroup: LotteryGroup | null
  initialQuery: string
  initialGame: string | null
  loggedIn: boolean
  testService: boolean
}

export function LotteryLobby({ games, initialGroup, initialQuery, initialGame, loggedIn, testService }: Props) {
  const [group, setGroup] = useState<LotteryGroup | null>(initialGroup)
  const [query, setQuery] = useState(initialQuery)
  const ticketGames = useMemo(() => games.filter((g) => groupOf(g) !== null), [games])
  const [selectedCode, setSelectedCode] = useState<string | null>(
    () => ticketGames.find((g) => g.code === initialGame)?.code ?? null,
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const [railOpen, setRailOpen] = useState(selectedCode !== null)
  const selected = ticketGames.find((g) => g.code === selectedCode) ?? null

  useEffect(() => {
    const params = new URLSearchParams()
    if (group) params.set('type', group)
    if (query.trim()) params.set('q', query.trim())
    if (selectedCode) params.set('game', selectedCode)
    const search = params.toString()
    window.history.replaceState(window.history.state, '', search ? `/lotteries?${search}` : '/lotteries')
  }, [group, query, selectedCode])

  const selectGame = (game: LotteryGame) => {
    setSelectedCode(game.code)
    setRailOpen(true)
    if (!window.matchMedia('(min-width: 1280px)').matches) setSheetOpen(true)
  }
  const clearGame = () => {
    setSelectedCode(null)
    setSheetOpen(false)
    setRailOpen(false)
  }
  const slip = { game: selected, loggedIn, testService, onClear: clearGame }

  const rewards = useMemo(() => games.filter((g) => groupOf(g) === null), [games])

  const q = query.trim().toLowerCase()
  const matching = ticketGames.filter(
    (g) => (!group || groupOf(g) === group) && (!q || g.name.toLowerCase().includes(q) || g.prizeSummary.toLowerCase().includes(q)),
  )
  const sections = LOTTERY_GROUPS.filter((g) => !group || g.id === group)
    .map((g) => ({ ...g, games: matching.filter((game) => groupOf(game) === g.id) }))
    .filter((s) => s.games.length > 0)

  const chips = [
    { id: null, label: 'All', count: ticketGames.length },
    ...LOTTERY_GROUPS.map((g) => ({ id: g.id, label: g.label, count: ticketGames.filter((game) => groupOf(game) === g.id).length })),
  ].filter((c) => c.count > 0) as { id: LotteryGroup | null; label: string; count: number }[]

  const reset = () => {
    setQuery('')
    setGroup(null)
  }

  return (
    <div className="flex items-start gap-4">
      <aside aria-label="Filter lottery games" className="sticky top-4 hidden w-44 shrink-0 flex-col gap-2 rounded-xl bg-surface p-3 ring-1 ring-border lg:flex">
        <h2 className="px-2 text-xs font-black uppercase tracking-wide text-muted-foreground">Game type</h2>
        <ul className="flex flex-col gap-1">
          {chips.map((chip) => (
            <li key={chip.label}>
              <button
                type="button"
                aria-pressed={group === chip.id}
                onClick={() => setGroup(chip.id)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm font-extrabold transition-colors',
                  group === chip.id ? 'bg-primary/15 text-primary' : 'hover:bg-surface-2',
                )}
              >
                {chip.label}
                <span className={cn('text-xs font-bold', group === chip.id ? 'text-primary' : 'text-muted-foreground')}>
                  {chip.count}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <div className={cn('flex min-w-0 flex-1 flex-col gap-4', selected && 'pb-16 xl:pb-0')}>
        <label className="flex items-center gap-2 rounded-xl bg-surface px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search lottery games</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games or prizes"
            className="h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
          />
        </label>

        <div role="group" aria-label="Game type" className="-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] lg:hidden">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-pressed={group === chip.id}
              onClick={() => setGroup(chip.id)}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition-colors',
                group === chip.id ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface ring-border hover:ring-primary',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {sections.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl bg-surface p-6 text-center">
            <p className="font-extrabold">No games match</p>
            <button type="button" onClick={reset} className="text-sm font-extrabold text-primary hover:underline">
              Show all games
            </button>
          </div>
        ) : (
          sections.map((section) => (
            <section key={section.id} aria-labelledby={`lot-${section.id}`} className="flex flex-col gap-2.5">
              <header className="flex items-center gap-2">
                <h2 id={`lot-${section.id}`} className="text-base font-black">
                  {section.label}
                </h2>
                <span className="text-xs font-bold text-muted-foreground">
                  {section.games.length} game{section.games.length === 1 ? '' : 's'}
                </span>
                {!group && section.games.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setGroup(section.id)}
                    className="ml-auto flex items-center text-sm font-extrabold text-primary hover:underline lg:hidden"
                  >
                    See all
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                )}
              </header>
              <ul
                className={cn(
                  'gap-3 lg:grid lg:grid-cols-2 xl:grid-cols-3',
                  group
                    ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
                    : '-mx-3 flex snap-x snap-mandatory scroll-px-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] lg:mx-0 lg:overflow-visible lg:px-0',
                )}
              >
                {section.games.map((game) => (
                  <li key={game.code} className={cn(!group && 'w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-auto')}>
                    <LotteryTile game={game} className="h-full" selected={game.code === selectedCode} onSelect={selectGame} />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}

        {rewards.length > 0 && !q && !group && (
          <section aria-labelledby="lot-rewards" className="flex flex-col gap-2.5">
            <h2 id="lot-rewards" className="text-base font-black">
              Earned with your tickets
            </h2>
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-surface ring-1 ring-border">
              {rewards.map((game) => (
                <li key={game.code}>
                  <Link
                    href={`/lotteries/${encodeURIComponent(game.code)}`}
                    className="flex items-center gap-3 p-3 transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-extrabold">{game.name}</span>
                      <span className="text-pretty text-xs leading-relaxed text-muted-foreground">{game.description}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <LotterySlipRail {...slip} open={railOpen} onOpenChange={setRailOpen} />
      <LotterySlipMobile {...slip} open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
