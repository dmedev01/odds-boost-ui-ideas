'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { ChevronsLeft, ChevronsRight, ChevronUp, Ticket, X } from 'lucide-react'
import { LotteryBuy } from '@/components/lotteries/lottery-buy'
import { availabilityLabel, priceLabel } from '@/components/lotteries/lottery-tile'
import { isInstantGame, isLiveGame, NUMBER_RULES, stakeOptions, type LotteryGame } from '@/lib/lottery/games'

type SlipProps = {
  game: LotteryGame | null
  loggedIn: boolean
  testService: boolean
  onClear: () => void
}

export function LotterySlipRail({
  open,
  onOpenChange,
  ...props
}: SlipProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const count = props.game ? 1 : 0
  if (!open) {
    return (
      <aside aria-label="Lottery ticket" className="hidden shrink-0 xl:block">
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label={`Open lottery ticket, ${count} game${count === 1 ? '' : 's'}`}
          aria-expanded={false}
          className="sticky top-[116px] flex w-14 flex-col items-center gap-3 rounded-xl bg-brand px-2 py-4 font-extrabold transition-colors hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Ticket className="size-4" aria-hidden="true" />
          <span className="rounded-full bg-primary px-2 text-xs leading-5 text-primary-foreground">{count}</span>
          <span className="text-sm [writing-mode:vertical-rl] rotate-180">Lottery ticket</span>
          <ChevronsLeft className="size-4" aria-hidden="true" />
        </button>
      </aside>
    )
  }
  return (
    <aside aria-label="Lottery ticket" className="hidden w-72 shrink-0 xl:block">
      <div className="sticky top-[116px] overflow-hidden rounded-xl bg-surface ring-1 ring-border">
        <SlipHeader count={count}>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Collapse lottery ticket"
            aria-expanded
            className="flex size-8 items-center justify-center rounded-md hover:bg-white/10"
          >
            <ChevronsRight className="size-4" aria-hidden="true" />
          </button>
        </SlipHeader>
        <SlipBody {...props} />
      </div>
    </aside>
  )
}

export function LotterySlipMobile({
  open,
  onOpenChange,
  ...props
}: SlipProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onOpenChange(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onOpenChange])

  if (!props.game) return null
  const price = priceLabel(props.game)

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-haspopup="dialog"
        className="fixed inset-x-3 bottom-[72px] z-40 flex h-12 items-center justify-between gap-3 rounded-xl bg-primary px-4 font-extrabold text-primary-foreground shadow-xl shadow-black/40 xl:hidden"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-sm text-primary">1</span>
          <span className="truncate">{props.game.name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm">
          {price}
          <ChevronUp className="size-4" aria-hidden="true" />
        </span>
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end xl:hidden" role="dialog" aria-modal="true" aria-label="Lottery ticket">
      <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close lottery ticket" onClick={() => onOpenChange(false)} />
      <div className="relative flex max-h-[88dvh] flex-col overflow-hidden rounded-t-2xl bg-surface">
        <SlipHeader count={1}>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close lottery ticket"
            className="flex size-9 items-center justify-center rounded-md hover:bg-white/10"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </SlipHeader>
        <div className="overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          <SlipBody {...props} />
        </div>
      </div>
    </div>
  )
}

function SlipHeader({ count, children }: { count: number; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 bg-brand px-4 py-3">
      <span className="flex items-center gap-2 font-extrabold">
        <Ticket className="size-4" aria-hidden="true" />
        Lottery ticket
        <span className="rounded-full bg-primary px-2 text-xs leading-5 text-primary-foreground">{count}</span>
      </span>
      {children}
    </div>
  )
}

function SlipBody({ game, loggedIn, testService, onClear }: SlipProps) {
  if (!game) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
        <Ticket className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-extrabold">Your ticket is empty</p>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">Tap a game to choose your ticket here.</p>
      </div>
    )
  }

  const buyable = game.directEntryAllowed && game.availability === 'OPEN' && !isLiveGame(game)

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-start gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-brand">
          <Image
            src={game.image}
            alt=""
            fill
            unoptimized={game.image.startsWith('http')}
            sizes="56px"
            className="object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="font-extrabold leading-snug">{game.name}</p>
          <p className="text-xs font-bold leading-snug text-primary">{game.prizeSummary}</p>
          <p className="text-xs text-muted-foreground">{game.scheduleSummary} · Cameroon time</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label={`Remove ${game.name} from ticket`}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {buyable ? (
        <LotteryBuy
          key={game.code}
          embedded
          gameCode={game.code}
          stakes={stakeOptions(game.stake)}
          numberRule={NUMBER_RULES[game.code] ?? null}
          instant={isInstantGame(game)}
          loggedIn={loggedIn}
          testService={testService}
        />
      ) : (
        <p className="rounded-lg bg-surface-2 p-3 text-center text-sm font-extrabold text-muted-foreground">
          {availabilityLabel(game) ?? 'Live play opens soon'}
        </p>
      )}

      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">Who can play: {game.eligibilitySummary}</p>
    </div>
  )
}
