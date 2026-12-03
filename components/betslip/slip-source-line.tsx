'use client'

import { Ticket, X } from 'lucide-react'
import { useLiveBucket } from '@/components/live/live-clock'
import { useI18n } from '@/components/i18n/i18n-provider'
import { resolveSelection } from '@/lib/data/selections'
import { useBetSlip } from './betslip-provider'

export function SlipSourceLine() {
  const { keys, source, dismissSource } = useBetSlip()
  const { t } = useI18n()
  const bucket = useLiveBucket()

  if (!source || !keys.some((k) => source.requested.includes(k))) return null

  const total = source.requested.length
  const missing = source.requested.filter(
    (k) => !source.added.includes(k) || resolveSelection(k, bucket) === null,
  ).length

  return (
    <div role="status" className="mx-3 mt-3 flex items-start gap-2 rounded-lg bg-background px-3 py-2">
      <Ticket className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <p className="flex min-w-0 flex-1 flex-col gap-0.5 text-xs leading-relaxed">
        <span>
          {t('booking.from')}{' '}
          <span className="font-mono font-extrabold tracking-wider text-foreground">{source.code}</span>
        </span>
        {missing > 0 && (
          <span className="font-semibold text-foreground">{t('booking.missing', { count: missing, total })}</span>
        )}
      </p>
      <button
        type="button"
        onClick={dismissSource}
        aria-label={t('booking.hide')}
        className="-m-1 shrink-0 rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
