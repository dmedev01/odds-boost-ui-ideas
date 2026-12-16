'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { settledMarkets } from '@/lib/data/result-markets'
import { outcomeOf, type MatchResult } from '@/lib/data/results'
import { cn } from '@/lib/utils'

export function ResultRow({ result, time }: { result: MatchResult; time: string }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const { home, away, score, halftime, status } = result
  const played = status === 'ft' && score
  const outcome = played ? outcomeOf(score) : null
  const markets = played ? settledMarkets(result, t) : []
  const statusLabel =
    status === 'ft' ? t('results.ft') : t(status === 'postponed' ? 'results.postponed' : 'results.abandoned')

  const spoken = played
    ? [
        `${home} ${score[0]}, ${away} ${score[1]}.`,
        `${statusLabel}.`,
        halftime ? t('results.htFull', { score: `${halftime[0]}-${halftime[1]}` }) : '',
      ].join(' ')
    : `${home} - ${away}. ${statusLabel}.`

  const summary = (
    <>
      <span className="sr-only">
        {time} {spoken}
      </span>
      <div aria-hidden className="flex items-center gap-3">
        <div className="flex w-16 shrink-0 flex-col text-xs">
          <span className="font-bold tabular-nums">{time}</span>
          <span className={cn('font-semibold', played ? 'text-muted-foreground' : 'text-destructive')}>{statusLabel}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <TeamLine name={home} ht={halftime?.[0]} ft={score?.[0]} won={outcome === '1'} lost={outcome === '2'} />
          <TeamLine name={away} ht={halftime?.[1]} ft={score?.[1]} won={outcome === '2'} lost={outcome === '1'} />
        </div>
        <span className="flex w-5 shrink-0 justify-end">
          {markets.length > 0 && (
            <ChevronDown
              className={cn('size-4 text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')}
            />
          )}
        </span>
      </div>
    </>
  )

  if (markets.length === 0) return <li className="px-3 py-2.5">{summary}</li>

  return (
    <li className={cn(open && 'bg-surface-2/40')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="block w-full px-3 py-2.5 text-left outline-none transition-colors hover:bg-surface-2/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {summary}
        <span className="sr-only">{t(open ? 'results.hideMarkets' : 'results.showMarkets')}</span>
      </button>
      {open && (
        <div id={panelId} className="px-3 pb-3">
          <h4 className="pb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t('results.marketResults')}</h4>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg bg-border/60 sm:grid-cols-2">
            {markets.map((m) => (
              <div key={m.market} className="flex items-baseline justify-between gap-3 bg-surface px-3 py-2">
                <dt className="text-xs text-muted-foreground">{t(m.market)}</dt>
                <dd className="text-pretty text-right text-sm font-bold tabular-nums">{m.result}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </li>
  )
}

function TeamLine({ name, ht, ft, won, lost }: { name: string; ht?: number; ft?: number; won: boolean; lost: boolean }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={cn('min-w-0 flex-1 truncate', won ? 'font-extrabold' : 'font-semibold', lost && 'text-muted-foreground')}>
        {name}
      </span>
      <span className="w-7 text-right text-xs tabular-nums text-muted-foreground">{ht ?? '-'}</span>
      <span className={cn('w-8 text-right font-black tabular-nums', lost && 'text-muted-foreground')}>{ft ?? '-'}</span>
    </div>
  )
}
