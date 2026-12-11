import type { Metadata } from 'next'
import { Fragment } from 'react'
import Link from 'next/link'
import { MatchList } from '@/components/sports/match-row'
import { LayoutGrid } from 'lucide-react'
import { SportsSearch } from '@/components/sports/sports-search'
import { SportIcon } from '@/components/sports/sport-icon'
import { PillStrip, Segmented, SportTileStrip, type SportTileItem, type StripItem } from '@/components/sports/sport-strip'
import { PromoSlot } from '@/components/site/promo-slot'
import { CompetitionPicker } from '@/components/sports/competition-picker'
import { DaySheet, type DayOption } from '@/components/sports/day-sheet'
import { MAJOR_TOURNAMENTS, MATCHES, SPORTS, TZ, type Match } from '@/lib/data/sports'
import { getT } from '@/lib/i18n/server'
import { popularTournaments, topCompetitions } from '@/lib/sports-catalog'
import { TournamentIcon } from '@/components/sports/tournament-icon'
import {
  allUpcomingDays,
  filterMatches,
  hasNarrowingFilter,
  matchingCompetitions,
  parseSportsQuery,
  sportsHref,
  upcomingDays,
} from '@/lib/sports-query'

export const metadata: Metadata = {
  title: 'Sports betting',
  description: 'Football, basketball and more: today’s matches, live betting, major tournaments and team search.',
}

/** Competition groups, popular competitions first, so a busy day opens on what most players want. */
function groupByCompetition(matches: Match[]) {
  const key = (m: Match) => `${m.country}|${m.league}`
  const rank = (league: string) => {
    const i = MAJOR_TOURNAMENTS.indexOf(league)
    return i === -1 ? MAJOR_TOURNAMENTS.length : i
  }
  return [...Map.groupBy(matches, key)]
    .map(([groupKey, items]) => {
      const sharedName = new Set(matches.filter((m) => m.league === items[0].league).map((m) => m.country)).size > 1
      const title = sharedName && items[0].country ? `${items[0].country} · ${items[0].league}` : items[0].league
      return { key: groupKey, title, items, rank: rank(items[0].league) }
    })
    .toSorted((a, b) => a.rank - b.rank)
}

export default async function SportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [query, { t, locale }] = await Promise.all([searchParams.then((p) => parseSportsQuery(p)), getT()])
  const matches = filterMatches(query)
  const narrowed = hasNarrowingFilter(query)
  const activeSport = SPORTS.find((s) => s.id === query.sport)

  const perSport = Map.groupBy(filterMatches(query, 'sport'), (m) => m.sport)
  const sportItems: SportTileItem[] = [
    {
      key: 'all',
      label: t('sports.all'),
      icon: <LayoutGrid className="size-5" aria-hidden="true" />,
      href: sportsHref(query, { sport: undefined }),
      active: !query.sport,
    },
    ...SPORTS.map((s) => ({
      key: s.id,
      label: s.name,
      icon: <SportIcon sportId={s.id} />,
      count: narrowed || s.playable ? (perSport.get(s.id)?.length ?? 0) : s.count,
      href: sportsHref(query, { sport: s.id }),
      active: query.sport === s.id,
    })).filter((item) => item.active || !narrowed || item.count > 0),
  ]

  const timeScope = filterMatches(query, 'when')
  const now = Date.now()
  const whenItems: StripItem[] = [
    { key: 'all', label: t('sports.when.all'), href: sportsHref(query, { live: false, when: undefined }), active: !query.live && !query.when },
    ...(query.live
      ? [
          {
            key: 'live',
            label: t('sports.when.live'),
            count: timeScope.filter((m) => m.live).length,
            href: sportsHref(query, { live: true, when: undefined }),
            active: true,
          },
        ]
      : []),
    ...['3h', ...upcomingDays(now)].map((when, i) => {
      const count = filterMatches({ ...query, live: false, when }, undefined, now).length
      return {
        key: when,
        label: dayLabel(when, i - 1),
        count,
        href: sportsHref(query, { live: false, when }),
        active: query.when === when,
        disabled: count === 0,
      }
    }),
  ]

  function dayLabel(when: string, offset: number) {
    if (when === '3h') return t('sports.when.3h')
    if (offset === 0) return t('sports.when.today')
    if (offset === 1) return t('sports.when.tomorrow')
    return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
      timeZone: TZ,
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(`${when}T12:00:00+01:00`))
  }

  const tabDays = new Set(upcomingDays(now))
  const longDay = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const dayOptions: DayOption[] = allUpcomingDays(now).map((day) => ({
    key: day,
    label: longDay.format(new Date(`${day}T12:00:00+01:00`)),
    count: filterMatches({ ...query, live: false, when: day }, undefined, now).length,
    href: sportsHref(query, { live: false, when: day }),
    active: query.when === day,
  }))
  const laterDay = query.when && query.when !== '3h' && !tabDays.has(query.when) ? dayLabel(query.when, 2) : undefined

  const activeCompetition = query.league
    ? `${query.country ?? MATCHES.find((m) => m.league === query.league)?.country ?? ''}|${query.league}`
    : undefined
  const pickBase = sportsHref(query, { league: undefined, country: undefined, live: false, when: undefined })

  const topRow: StripItem[] = topCompetitions(query.sport ?? 'all').map((c) => ({
    key: `${c.country}|${c.name}`,
    label: c.label,
    icon: <TournamentIcon name={c.name} country={c.country} sportId={c.sport} />,
    count: c.count,
    href: sportsHref(query, { league: c.name, country: c.country, live: false, when: undefined, q: '' }),
    active: activeCompetition === `${c.country}|${c.name}`,
  }))
  const competitions = matchingCompetitions(query)
  const groups = groupByCompetition(matches)
  const playableNames = SPORTS.filter((s) => s.playable).map((s) => s.name.toLowerCase())

  const title = query.league ?? (query.live ? t('sports.liveTitle') : activeSport?.name ?? t('sports.title'))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex shrink-0 items-center gap-2.5 text-2xl font-black">
            {activeSport && <SportIcon sportId={activeSport.id} size={28} />}
            <span className="max-w-40 truncate sm:max-w-none">{title}</span>
          </h1>
          <SportsSearch
            query={query}
            className="w-full max-w-md flex-1"
            labels={{
              placeholder: t('sports.search'),
              label: t('sports.searchLabel'),
              submit: t('sports.searchSubmit'),
              clear: t('sports.clear'),
            }}
          />
        </div>
        <SportTileStrip label={t('sports.sportsNav')} items={sportItems} />
        <div className="flex min-w-0 items-center gap-2">
          <Segmented label={t('sports.whenNav')} items={whenItems} />
          <DaySheet
            days={dayOptions}
            activeLabel={laterDay}
            labels={{
              open: t('sports.moreDates'),
              title: t('sports.pickDate'),
              close: t('sports.close'),
              none: t('sports.noMatchesDay'),
            }}
          />
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0">
        <CompetitionPicker
          sport={query.sport ?? 'all'}
          current={query.league}
          activeKey={activeCompetition}
          allHref={sportsHref(query, { league: undefined, country: undefined })}
          pickBase={pickBase}
          popular={popularTournaments(query.sport ?? 'all')}
          labels={{
            all: t('sports.allCompetitions'),
            title: t('sports.pickCompetition'),
            search: t('sports.searchCountries'),
            popular: t('sports.popular'),
            topCountries: t('sports.topCountries'),
            byCountry: t('sports.byCountry'),
            noMatch: t('sports.noCountryMatch'),
            none: t('sports.noCompetitions'),
            close: t('sports.close'),
            clear: t('sports.clearCompetition'),
            outright: t('sports.outright'),
            loading: t('sports.loadingCompetitions'),
            loadError: t('sports.loadError'),
            retry: t('sports.retry'),
          }}
        />
          </div>
          {topRow.length > 0 && (
            <div className="min-w-0 flex-1">
              <PillStrip label={t('home.topCompetitions')} items={topRow} />
            </div>
          )}
        </div>
      </div>

      {competitions.length > 0 && (
        <section aria-labelledby="competition-hits" className="flex flex-col gap-2">
          <h2 id="competition-hits" className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            {t('sports.competitions')}
          </h2>
          <PillStrip
            label={t('sports.competitions')}
            items={competitions.map((c) => ({
              key: c.league,
              label: c.league,
              count: c.count,
              href: sportsHref(query, { league: c.league, q: '' }),
              active: false,
            }))}
          />
        </section>
      )}

      {query.q && matches.length > 0 && (
        <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
          {t('sports.results', { n: matches.length, q: query.q })}
        </p>
      )}

      {groups.length > 0 ? (
        groups.map((g, i) => (
          <Fragment key={g.key}>
            <MatchList title={g.title} matches={g.items} />
            {i === 0 && !query.q && <PromoSlot placement="sports" />}
          </Fragment>
        ))
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-surface p-8 text-center">
          <p className="text-pretty text-sm text-muted-foreground">
            {activeSport && !activeSport.playable
              ? t('sports.notInPreview', { sport: activeSport.name, n: activeSport.count, list: playableNames.join(' & ') })
              : query.q
                ? t('sports.emptySearch', { q: query.q })
                : t('sports.empty')}
          </p>
          <Link href="/sports" className="text-sm font-bold text-primary hover:underline">
            {t('sports.reset')}
          </Link>
        </div>
      )}
    </div>
  )
}
