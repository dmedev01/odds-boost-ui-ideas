'use client'

import { useI18n } from '@/components/i18n/i18n-provider'
import { outcomeOf, type MatchResult } from '@/lib/data/results'
import { cn } from '@/lib/utils'

export function ResultRow({ result, time }: { result: MatchResult; time: string }) {
  const { t } = useI18n()
  const { home, away, score, halftime, status } = result
  const played = status === 'ft' && score
  const outcome = played ? outcomeOf(score) : null
  const statusLabel =
    status === 'ft' ? t('results.ft') : t(status === 'postponed' ? 'results.postponed' : 'results.abandoned')

  const spoken = played
    ? [
        `${home} ${score[0]}, ${away} ${score[1]}.`,
        `${statusLabel}.`,
        halftime ? t('results.htFull', { score: `${halftime[0]}-${halftime[1]}` }) : '',
      ].join(' ')
    : `${home} - ${away}. ${statusLabel}.`

  return (
    <li className="px-3 py-2.5">
      <span className="sr-only">
        {time} {spoken}
      </span>
      <div aria-hidden className="flex items-center gap-3">
        <div className="flex w-16 shrink-0 flex-col text-xs">
          <span className="font-bold tabular-nums">{time}</span>
          <span className={cn('font-semibold', played ? 'text-muted-foreground' : 'text-destructive')}>
            {statusLabel}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <TeamLine name={home} ht={halftime?.[0]} ft={score?.[0]} won={outcome === '1'} lost={outcome === '2'} />
          <TeamLine name={away} ht={halftime?.[1]} ft={score?.[1]} won={outcome === '2'} lost={outcome === '1'} />
        </div>
      </div>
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
