import type { Metadata } from 'next'
import Link from 'next/link'
import { MatchRow } from '@/components/sports/match-row'
import { Notice } from '@/components/v4/ui-states'
import { CalendarDatePicker } from '@/components/sports/calendar-date-picker'
import { getCalendar, getCalendarDay, getCalendarRange } from '@/lib/data/calendar'
import { RESULTS_TZ } from '@/lib/data/results'
import type { Match } from '@/lib/data/sports'
import { getT } from '@/lib/i18n/server'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Calendar' }

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const [{ day: requested }, { t, locale }] = await Promise.all([searchParams, getT()])
  const now = Date.now()
  const days = getCalendar(now)
  const range = getCalendarRange(now)
  const selected =
    days.find((d) => d.key === requested) ??
    (requested ? getCalendarDay(requested, now) : null) ??
    days.find((d) => d.matches.length > 0) ??
    days[0]

  const tag = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const weekday = new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, weekday: 'short' })
  const date = new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, day: 'numeric', month: 'short' })
  const fullDate = new Intl.DateTimeFormat(tag, {
    timeZone: RESULTS_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const time = new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, hour: '2-digit', minute: '2-digit' })
  const dayName = (offset: number, at: number) =>
    offset === 0 ? t('calendar.today') : offset === 1 ? t('calendar.tomorrow') : weekday.format(at)

  const groups = new Map<string, Match[]>()
  for (const m of selected.matches) {
    const name = [m.country, m.league].filter(Boolean).join(' · ')
    groups.set(name, [...(groups.get(name) ?? []), { ...m, kickoff: time.format(m.startsAt) }])
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-balance text-2xl font-black">{t('calendar.title')}</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('calendar.description')}</p>
      </header>

      <nav aria-label={t('calendar.days')}>
        <ul className="no-scrollbar flex gap-2 overflow-x-auto">
          {days.map((d) => {
            const active = d.key === selected.key
            return (
              <li key={d.key} className="shrink-0">
                <Link
                  href={`/calendar?day=${d.key}`}
                  aria-current={active ? 'date' : undefined}
                  className={cn(
                    'flex min-w-16 flex-col items-center rounded-xl px-3 py-2 transition-colors',
                    active ? 'bg-primary text-primary-foreground' : 'bg-surface-2 hover:bg-surface',
                  )}
                >
                  <span className="text-sm font-extrabold capitalize">{dayName(d.offset, d.at)}</span>
                  <span className={cn('text-xs font-bold', active ? 'opacity-90' : 'text-muted-foreground')}>
                    {date.format(d.at)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <CalendarDatePicker
        key={selected.key}
        value={selected.key}
        min={range.min}
        max={range.max}
        label={t('calendar.pickDate')}
        submitLabel={t('calendar.show')}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-extrabold first-letter:uppercase">{fullDate.format(selected.at)}</h2>
        <p className="text-sm font-bold text-muted-foreground">
          {t('calendar.count', { count: selected.matches.length })}
        </p>
      </div>

      {groups.size > 0 ? (
        [...groups].map(([name, matches]) => (
          <section key={name} className="flex flex-col gap-1">
            <h2 className="px-3 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{name}</h2>
            <ul className="rounded-xl bg-surface">
              {matches.map((m) => (
                <MatchRow key={m.id} match={m} />
              ))}
            </ul>
          </section>
        ))
      ) : (
        <Notice title={t('calendar.empty')}>{t('calendar.emptyHint')}</Notice>
      )}
    </div>
  )
}
