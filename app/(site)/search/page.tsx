import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { MatchList } from '@/components/sports/match-row'
import { SportIcon } from '@/components/sports/sport-icon'
import { PillStrip } from '@/components/sports/sport-strip'
import { MATCHES, SPORTS, type Match } from '@/lib/data/sports'
import { getT } from '@/lib/i18n/server'
import { filterMatches, matchingCompetitions, sportsHref, type SportsQuery } from '@/lib/sports-query'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Find a team, competition or country and bet on its next matches.',
}

const MIN_LENGTH = 2
const MAX_RESULTS = 40

const popularCompetitions = [...Map.groupBy(MATCHES, (m) => m.league)]
  .map(([league, items]) => ({ league, count: items.length }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 10)

function groupByCompetition(matches: Match[]) {
  return [...Map.groupBy(matches, (m) => `${m.country}|${m.league}`)].map(([key, items]) => ({
    key,
    title: items[0].country ? `${items[0].country} · ${items[0].league}` : items[0].league,
    items,
  }))
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { t } = await getT()
  const raw = (await searchParams).q
  const q = ((Array.isArray(raw) ? raw[0] : raw) ?? '').trim().slice(0, 60)
  const query: SportsQuery = { live: false, q }
  const searching = q.length >= MIN_LENGTH

  const matches = searching ? filterMatches(query) : []
  const competitions = searching ? matchingCompetitions(query) : []
  const groups = groupByCompetition(matches.slice(0, MAX_RESULTS))

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-black">{t('search.title')}</h1>

      <form action="/search" method="get" role="search" className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="search-q" className="sr-only">
            {t('sports.searchLabel')}
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t('sports.search')}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="search"
            autoFocus={!q}
            className="h-11 w-full rounded-lg bg-surface pl-9 pr-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <button
          type="submit"
          className="h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90"
        >
          {t('sports.searchSubmit')}
        </button>
      </form>

      {!q && <p className="text-sm text-muted-foreground">{t('search.hint')}</p>}
      {q && !searching && <p className="text-sm text-muted-foreground">{t('search.tooShort')}</p>}

      {!searching && (
        <>
          <section aria-labelledby="popular-competitions" className="flex flex-col gap-2">
            <h2 id="popular-competitions" className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              {t('search.popular')}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {popularCompetitions.map((c) => (
                <li key={c.league}>
                  <Link
                    href={sportsHref({ live: false, q: '', league: c.league })}
                    className="flex h-9 items-center gap-2 rounded-full bg-surface px-3 text-sm font-bold hover:bg-surface-2"
                  >
                    {c.league}
                    <span className="text-xs font-semibold text-muted-foreground">{c.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="search-sports" className="flex flex-col gap-2">
            <h2 id="search-sports" className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              {t('search.sports')}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SPORTS.filter((s) => s.playable).map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/sports?sport=${s.id}`}
                    className="flex h-12 items-center gap-2.5 rounded-xl bg-surface px-3 text-sm font-bold hover:bg-surface-2"
                  >
                    <SportIcon sportId={s.id} size={20} />
                    <span className="min-w-0 flex-1 truncate">{s.name}</span>
                    <span className="text-xs font-semibold text-muted-foreground">{s.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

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
              href: sportsHref({ live: false, q: '', league: c.league }),
              active: false,
            }))}
          />
        </section>
      )}

      {searching && (
        <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
          {matches.length > 0 ? t('sports.results', { n: matches.length, q }) : t('sports.emptySearch', { q })}
          {matches.length > MAX_RESULTS && ` ${t('search.showing', { n: MAX_RESULTS })}`}
        </p>
      )}

      {groups.map((g) => (
        <MatchList key={g.key} title={g.title} matches={g.items} />
      ))}

      {matches.length > MAX_RESULTS && (
        <Link href={sportsHref(query)} className="self-center text-sm font-bold text-primary hover:underline">
          {t('search.seeAll')}
        </Link>
      )}
    </div>
  )
}
