import { dayKey, MATCHES, SPORTS, type Match } from '@/lib/data/sports'

/** '3h' or a calendar day (YYYY-MM-DD, Cameroon time). */
export type When = string

export interface SportsQuery {
  sport?: string
  league?: string
  /** Narrows `league` when two countries share a competition name. */
  country?: string
  live: boolean
  when?: When
  q: string
}

const THREE_HOURS = 3 * 60 * 60 * 1000
const DAY = 86_400_000
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function parseSportsQuery(params: Record<string, string | string[] | undefined>, now = Date.now()): SportsQuery {
  const get = (key: string) => {
    const value = params[key]
    return (Array.isArray(value) ? value[0] : value)?.trim() || undefined
  }
  const sport = get('sport')
  const when = get('when')
  const league = get('league')
  return {
    sport: SPORTS.some((s) => s.id === sport) ? sport : undefined,
    league,
    country: league ? get('country') : undefined,
    live: get('live') === '1',
    when: when === 'today' ? dayKey(now) : when === '3h' || (when && DAY_PATTERN.test(when)) ? when : undefined,
    q: (get('q') ?? '').slice(0, 60),
  }
}

export function sportsHref(query: SportsQuery, patch: Partial<SportsQuery> = {}) {
  const next = { ...query, ...patch }
  const params = new URLSearchParams()
  if (next.sport) params.set('sport', next.sport)
  if (next.league) params.set('league', next.league)
  if (next.league && next.country) params.set('country', next.country)
  if (next.live) params.set('live', '1')
  if (next.when) params.set('when', next.when)
  if (next.q) params.set('q', next.q)
  const search = params.toString()
  return search ? `/sports?${search}` : '/sports'
}

/** Case- and accent-insensitive, so "atletico" finds "Atlético". */
export const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function matchesText(match: Match, q: string) {
  if (!q) return true
  const haystack = fold(`${match.home} ${match.away} ${match.league} ${match.country}`)
  return fold(q)
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}

function matchesWhen(match: Match, query: SportsQuery, now: number) {
  if (query.live) return Boolean(match.live)
  if (!query.when) return true
  if (query.when === '3h') return Boolean(match.live) || (match.startsAt >= now && match.startsAt - now <= THREE_HOURS)
  if (match.live) return query.when === dayKey(now)
  return dayKey(match.startsAt) === query.when
}

/** Matches for the query. `ignore` drops one filter, so a filter's own options can show their counts. */
export function filterMatches(query: SportsQuery, ignore?: 'sport' | 'when' | 'league', now = Date.now()) {
  return MATCHES.filter(
    (m) =>
      (ignore === 'sport' || !query.sport || m.sport === query.sport) &&
      (ignore === 'league' || !query.league || (m.league === query.league && (!query.country || m.country === query.country))) &&
      (ignore === 'when' || matchesWhen(m, query, now)) &&
      matchesText(m, query.q),
  )
}

/** Today, tomorrow and the next five days. */
export function upcomingDays(now = Date.now()) {
  return Array.from({ length: 7 }, (_, i) => dayKey(now + i * DAY))
}

/** Every day from today to the last scheduled match, including empty days. */
export function allUpcomingDays(now = Date.now()) {
  const last = Math.max(now, ...MATCHES.map((m) => m.startsAt))
  const days: string[] = []
  for (let t = now; dayKey(t) <= dayKey(last); t += DAY) days.push(dayKey(t))
  return days
}

export interface CompetitionOption {
  league: string
  country: string
  count: number
}

/** Every competition with matches for the current sport, day and search, ignoring the chosen competition. */
export function competitionsInScope(query: SportsQuery, now = Date.now()): CompetitionOption[] {
  const counts = new Map<string, CompetitionOption>()
  for (const m of filterMatches(query, 'league', now)) {
    const key = `${m.country}|${m.league}`
    const entry = counts.get(key) ?? { league: m.league, country: m.country, count: 0 }
    entry.count += 1
    counts.set(key, entry)
  }
  return [...counts.values()]
}

/** Competitions whose name matches the search, with how many matches each has. */
export function matchingCompetitions(query: SportsQuery) {
  if (!query.q) return []
  const q = fold(query.q)
  const counts = new Map<string, number>()
  for (const m of MATCHES) {
    if (query.sport && m.sport !== query.sport) continue
    if (fold(m.league).includes(q)) counts.set(m.league, (counts.get(m.league) ?? 0) + 1)
  }
  return [...counts].map(([league, count]) => ({ league, count })).sort((a, b) => b.count - a.count).slice(0, 8)
}

export function hasNarrowingFilter(query: SportsQuery) {
  return query.live || Boolean(query.when) || Boolean(query.q) || Boolean(query.league)
}
