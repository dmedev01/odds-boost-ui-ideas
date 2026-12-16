'use client'

import { Wrench, X } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { pausedActions, type Maintenance } from '@/lib/maintenance'
import { cn } from '@/lib/utils'

const TZ = 'Africa/Douala'

/** Site-wide strip under the header. Upcoming windows can be hidden for the visit; an active one stays. */
export function MaintenanceNotice({
  maintenance: w,
  phase,
  className,
}: {
  maintenance: Maintenance
  phase: 'upcoming' | 'active'
  className?: string
}) {
  const { t, locale } = useI18n()
  const [hidden, setHidden] = useState(false)
  if (hidden) return null

  const tag = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const time = new Intl.DateTimeFormat(tag, { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
  const day = new Intl.DateTimeFormat(tag, { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(w.start)
  const active = phase === 'active'
  const paused = new Intl.ListFormat(tag, { type: 'conjunction' }).format(
    pausedActions(w).map((a) => t(`maint.action.${a}`)),
  )
  const when = active
    ? t('maint.until', { end: time.format(w.end) })
    : t('maint.when', { day: day.charAt(0).toUpperCase() + day.slice(1), start: time.format(w.start), end: time.format(w.end) })

  return (
    <div
      role={active ? 'alert' : 'status'}
      className={cn('border-b border-border', active ? 'bg-destructive/15' : 'bg-primary/10', className)}
    >
      <div className="mx-auto flex max-w-[1440px] items-start gap-3 px-3 py-2.5 lg:px-4">
        <Wrench className={cn('mt-0.5 size-4 shrink-0', active ? 'text-destructive' : 'text-primary')} aria-hidden="true" />
        <p className="min-w-0 flex-1 text-pretty text-sm leading-relaxed">
          <strong className="font-bold">{t(active ? 'maint.activeTitle' : 'maint.upcomingTitle')}. </strong>
          <span className="text-muted-foreground">
            {when} {paused && `${t('maint.paused', { list: paused })} `}
            {t('maint.safe')}
          </span>
        </p>
        {!active && (
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label={t('maint.hide')}
            className="-m-1.5 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}
