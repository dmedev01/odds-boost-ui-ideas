'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Shuffle, Ticket, Trash2 } from 'lucide-react'
import { placeJackpot } from '@/app/actions/bets'
import { useBetSlip } from '@/components/betslip/betslip-provider'
import { SavedSlipNotice } from '@/components/betslip/saved-slip-notice'
import { SlipTopUp } from '@/components/betslip/slip-topup'
import { Button, buttonVariants } from '@/components/ui/button'
import { countLines, JACKPOT, JACKPOT_EVENTS, type JackpotPick } from '@/lib/data/jackpot'
import { formatMoney, formatOdds } from '@/lib/format'
import { cn } from '@/lib/utils'

const OUTCOMES: JackpotPick[] = ['1', 'X', '2']

export function JackpotBoard({ isAuthed, intro }: { isAuthed: boolean; intro?: React.ReactNode }) {
  const router = useRouter()
  const [picks, setPicks] = useState<Record<string, JackpotPick[]>>({})
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const completed = JACKPOT_EVENTS.filter((e) => picks[e.id]?.length).length
  const lines = completed === JACKPOT_EVENTS.length ? countLines(picks) : 0
  const tooMany = lines > JACKPOT.maxLines
  const { balance } = useBetSlip()
  const shortfall = isAuthed && balance !== null ? lines * JACKPOT.linePrice - balance : 0

  function toggle(eventId: string, pick: JackpotPick) {
    setStatus(null)
    setPicks((prev) => {
      const current = prev[eventId] ?? []
      const next = current.includes(pick) ? current.filter((p) => p !== pick) : [...current, pick]
      return { ...prev, [eventId]: next }
    })
  }

  function quickPick() {
    setStatus(null)
    setPicks(Object.fromEntries(JACKPOT_EVENTS.map((e) => [e.id, [OUTCOMES[Math.floor(Math.random() * 3)]]])))
  }

  async function place() {
    const res = await placeJackpot({ picks })
    if (res.ok) {
      setStatus({ ok: true, text: `${res.message}: ${res.lines} line${res.lines > 1 ? 's' : ''}. Good luck!` })
      setPicks({})
      router.refresh()
    } else setStatus({ ok: false, text: res.error })
    return res
  }

  function submit() {
    startTransition(async () => {
      await place()
    })
  }

  return (
    <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-x-4 xl:gap-y-3">
      {intro && <div className="flex min-w-0 flex-col gap-4 xl:col-start-1">{intro}</div>}
    <div className="flex flex-col gap-3 pb-24 lg:pb-0 xl:contents">
      <div className="flex items-center justify-between gap-2 xl:col-start-1">
        <p className="text-sm font-bold text-muted-foreground">
          <span className="text-foreground">{completed}</span>/15 predicted
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={quickPick} className="gap-1.5 font-bold">
            <Shuffle className="size-4" aria-hidden="true" />
            Quick pick
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setPicks({})} className="gap-1.5 font-bold" disabled={!completed}>
            <Trash2 className="size-4" aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>

      <ol className="overflow-hidden rounded-xl bg-surface xl:col-start-1">
        {JACKPOT_EVENTS.map((e, i) => (
          <li
            key={e.id}
            className="flex flex-col gap-2 border-b border-border px-3 py-2.5 last:border-0 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-3"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-extrabold">
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-bold leading-snug text-pretty break-words">{e.home}</span>
                <span className="text-sm font-bold leading-snug text-pretty break-words">
                  <span className="sr-only">vs </span>
                  {e.away}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {e.league} · {e.kickoff}
                </span>
              </div>
            </div>
            <div
              className="grid grid-cols-3 gap-1 pl-10 min-[400px]:flex min-[400px]:shrink-0 min-[400px]:pl-0"
              role="group"
              aria-label={`${e.home} vs ${e.away} prediction`}
            >
              {OUTCOMES.map((o) => {
                const active = picks[e.id]?.includes(o)
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${e.home} vs ${e.away}: ${o} at ${formatOdds(e.odds[o])}`}
                    onClick={() => toggle(e.id, o)}
                    className={cn(
                      'flex min-h-10 w-full flex-row items-center justify-between gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-extrabold transition-colors min-[400px]:w-14 min-[400px]:flex-col min-[400px]:items-start min-[400px]:justify-center min-[400px]:gap-0.5 min-[400px]:px-2 sm:w-20 sm:flex-row sm:items-center sm:justify-between sm:gap-1.5 sm:py-1',
                      active ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-foreground hover:bg-accent',
                    )}
                  >
                    <span className={cn('text-xs font-bold leading-tight', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                      {o}
                    </span>
                    <span>{formatOdds(e.odds[o])}</span>
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ol>

      <aside
        aria-label="Jackpot ticket"
        className="sticky bottom-[72px] z-30 flex flex-col gap-2 rounded-xl bg-brand p-4 shadow-xl shadow-black/40 lg:bottom-4 xl:bottom-auto xl:top-[116px] xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:shadow-none"
      >
        <div className="hidden items-center justify-between gap-2 border-b border-white/15 pb-3 xl:flex">
          <span className="flex items-center gap-2 font-extrabold">
            <Ticket className="size-4" aria-hidden="true" />
            Jackpot ticket
          </span>
          <span className="rounded-full bg-primary px-2 text-xs font-extrabold leading-5 text-primary-foreground">
            {completed}/15
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-white/80">
            {lines} line{lines === 1 ? '' : 's'} × {formatMoney(JACKPOT.linePrice)}
          </span>
          <span className="text-lg font-black">{formatMoney(lines * JACKPOT.linePrice)}</span>
        </div>
        {tooMany && <p className="text-xs font-bold text-destructive">Maximum {JACKPOT.maxLines} lines per ticket.</p>}
        {status && (
          <p role="status" className={cn('text-sm font-bold', status.ok ? 'text-success' : 'text-destructive')}>
            {status.text}
          </p>
        )}
        <SavedSlipNotice />
        {isAuthed ? (
          <SlipTopUp needed={lines > 0 && !tooMany && shortfall > 0} shortfall={shortfall} onPaid={place}>
            <Button size="lg" className="h-11 font-extrabold" disabled={!lines || tooMany || pending} onClick={submit}>
              {pending ? 'Placing ticket…' : lines ? 'Place jackpot ticket' : `Predict ${15 - completed} more match${15 - completed === 1 ? '' : 'es'}`}
            </Button>
          </SlipTopUp>
        ) : (
          <Link href="/sign-in" className={buttonVariants({ size: 'lg', className: 'h-11 font-extrabold' })}>
            Log in to play
          </Link>
        )}
      </aside>
    </div>
    </div>
  )
}
