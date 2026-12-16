'use client'

import { Search, X } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { SportIcon } from '@/components/sports/sport-icon'
import { Notice } from '@/components/v4/ui-states'
import { RESULTS_TZ, type MatchResult, type ResultDay } from '@/lib/data/results'
import { cn } from '@/lib/utils'
import { ResultRow } from './result-row'

const ALL = 'all'
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const leagueOf = (r: MatchResult) => [r.country, r.league].filter(Boolean).join(' · ')

const chip = (active: boolean) =>
  cn(
    'flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
    active ? 'bg-primary text-primary-foreground' : 'bg-surface-2 hover:bg-background',
  )

export function ResultsBrowser({
  results,
  days,
  sports,
}: {
  results: MatchResult[]
  days: ResultDay[]
  sports: { id: string; name: string }[]
}) {
  const { t, locale } = useI18n()
  const ids = { league: useId(), team: useId() }
  const latestDayFor = (sportId: string) =>
    days.find((d) => results.some((r) => r.sport === sportId && r.dayKey === d.key))?.key ?? days[0].key
  const [sport, setSport] = useState(sports[0]?.id ?? 'football')
  const [day, setDay] = useState(() => latestDayFor(sports[0]?.id ?? 'football'))
  const pickSport = (id: string) => {
    setSport(id)
    if (!results.some((r) => r.sport === id && r.dayKey === day)) setDay(latestDayFor(id))
  }
  const [league, setLeague] = useState(ALL)
  const [query, setQuery] = useState('')

  const fmt = useMemo(() => {
    const tag = locale === 'fr' ? 'fr-FR' : 'en-GB'
    return {
      weekday: new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, weekday: 'short' }),
      date: new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, day: 'numeric', month: 'short' }),
      time: new Intl.DateTimeFormat(tag, { timeZone: RESULTS_TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    }
  }, [locale])

  const dayName = (d: ResultDay) => {
    if (d.offset === 0) return t('results.today')
    if (d.offset === 1) return t('results.yesterday')
    const w = fmt.weekday.format(d.noon)
    return w.charAt(0).toUpperCase() + w.slice(1)
  }

  const q = normalize(query)
  const matchesTeam = (r: MatchResult) => !q || normalize(r.home).includes(q) || normalize(r.away).includes(q)

  const forSport = results.filter((r) => r.sport === sport)
  const forDay = forSport.filter((r) => r.dayKey === day)
  const leagues = [...new Set(forDay.map(leagueOf))].sort((a, b) => a.localeCompare(b))
  const activeLeague = leagues.includes(league) ? league : ALL
  const shown = forDay.filter((r) => (activeLeague === ALL || leagueOf(r) === activeLeague) && matchesTeam(r))
  const groups = Map.groupBy(shown, leagueOf)

  const teamDays = q && shown.length === 0
    ? days
        .map((d) => ({ d, count: forSport.filter((r) => r.dayKey === d.key && matchesTeam(r)).length }))
        .filter((x) => x.count > 0)
    : []

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl bg-surface p-3">
        {sports.length > 1 && (
          <div role="group" aria-label={t('results.sports')} className="no-scrollbar flex gap-2 overflow-x-auto">
            {sports.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === sport}
                onClick={() => pickSport(s.id)}
                className={chip(s.id === sport)}
              >
                <SportIcon sportId={s.id} size={16} />
                {s.name}
              </button>
            ))}
          </div>
        )}

        <div role="group" aria-label={t('results.days')} className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
          {days.map((d) => {
            const active = d.key === day
            return (
              <button
                key={d.key}
                type="button"
                aria-pressed={active}
                onClick={() => setDay(d.key)}
                className={cn(
                  'flex min-w-16 shrink-0 flex-col items-center rounded-lg px-3 py-1.5 transition-colors',
                  active ? 'bg-primary text-primary-foreground' : 'bg-surface-2 hover:bg-background',
                )}
              >
                <span className="text-xs font-extrabold">{dayName(d)}</span>
                <span className={cn('text-xs', !active && 'text-muted-foreground')}>{fmt.date.format(d.noon)}</span>
              </button>
            )
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor={ids.league} className="text-xs font-bold text-muted-foreground">
              {t('results.competition')}
            </label>
            <select
              id={ids.league}
              value={activeLeague}
              onChange={(e) => setLeague(e.target.value)}
              className="h-11 rounded-lg bg-surface-2 px-3 text-sm font-semibold ring-1 ring-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value={ALL}>{t('results.allCompetitions')}</option>
              {leagues.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={ids.team} className="text-xs font-bold text-muted-foreground">
              {t('results.team')}
            </label>
            <div className="relative flex items-center">
              <Search aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
              <input
                id={ids.team}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('results.teamPlaceholder')}
                autoComplete="off"
                className="h-11 w-full rounded-lg bg-surface-2 pl-9 pr-10 text-sm font-semibold ring-1 ring-border placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('results.clearTeam')}
                  className="absolute right-1 flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                >
                  <X aria-hidden className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="text-sm font-bold">
        {t('results.count', { count: shown.length })}
      </p>

      {shown.length > 0 ? (
        [...groups].map(([name, rows]) => (
          <section key={name} className="flex flex-col gap-1">
            <div className="flex items-center gap-2 px-3">
              <h2 className="min-w-0 flex-1 truncate text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                {name}
              </h2>
              <span aria-hidden className="w-7 text-right text-xs font-bold text-muted-foreground">
                {t('results.htShort')}
              </span>
              <span aria-hidden className="w-8 text-right text-xs font-bold text-muted-foreground">
                {t('results.ft')}
              </span>
              <span aria-hidden className="w-5" />
            </div>
            <ul className="flex flex-col divide-y divide-border rounded-xl bg-surface">
              {rows.map((r) => (
                <ResultRow key={r.id} result={r} time={fmt.time.format(r.startsAt)} />
              ))}
            </ul>
          </section>
        ))
      ) : q ? (
        <Notice tone="info" title={teamDays.length ? t('results.noTeam', { query: query.trim() }) : t('results.noTeamAnyDay', { query: query.trim() })}>
          {teamDays.length > 0 && (
            <div className="mt-2 flex flex-col gap-2">
              <span>{t('results.foundOn')}</span>
              <div className="flex flex-wrap gap-2">
                {teamDays.map(({ d, count }) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => {
                      setDay(d.key)
                      setLeague(ALL)
                    }}
                    className="rounded-full bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"
                  >
                    {dayName(d)} · {fmt.date.format(d.noon)} ({count})
                  </button>
                ))}
              </div>
            </div>
          )}
        </Notice>
      ) : (
        <Notice tone="info" title={t('results.empty')}>
          {t('results.emptyHint')}
        </Notice>
      )}
    </div>
  )
}
