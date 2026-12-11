import { MAJOR_TOURNAMENTS, MATCHES, SPORTS, type Match } from '@/lib/data/sports'

/**
 * Mirrors the three V2 calls behind the "All competitions" modal, with no time window (the `0` in the path):
 *   v2/sport/{sportId}/0/categories      -> categoriesFor()
 *   v2/sport/{categoryId}/0/tournaments  -> tournamentsFor()
 *   v2/sport/{tournamentId}/0/matches    -> the /sports page with ?league=&country= and no day filter
 * Swap these bodies for the real API calls; the shapes match the fields the modal needs.
 */

export interface Category {
  id: string
  name: string
  count: number
  /** V2 `categoryGroup`; "TopCountry" rows get their own section. */
  group?: 'TopCountry'
}

export interface Tournament {
  id: string
  name: string
  country: string
  count: number
  /** V2 `is_outright` (ids starting with `sr:season:`). Shown with a tag, never hidden. */
  isOutright: boolean
}

const ALL = 'all'
const SEPARATOR = '~'

export const isSportScope = (sport: string) => sport === ALL || SPORTS.some((s) => s.id === sport)

const inSport = (sport: string) => (m: Match) => sport === ALL || m.sport === sport

const topCountries = new Set(MATCHES.filter((m) => MAJOR_TOURNAMENTS.includes(m.league)).map((m) => m.country))

export function categoriesFor(sport: string): Category[] {
  const counts = new Map<string, number>()
  for (const m of MATCHES.filter(inSport(sport))) {
    if (m.country) counts.set(m.country, (counts.get(m.country) ?? 0) + 1)
  }
  return [...counts]
    .map(([name, count]) => ({
      id: `${sport}${SEPARATOR}${name}`,
      name,
      count,
      ...(topCountries.has(name) ? { group: 'TopCountry' as const } : {}),
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name))
}

export function tournamentsFor(categoryId: string): Tournament[] | null {
  const [sport, country, ...rest] = categoryId.split(SEPARATOR)
  if (!sport || !country || rest.length > 0 || !isSportScope(sport)) return null
  const counts = new Map<string, number>()
  for (const m of MATCHES.filter(inSport(sport))) {
    if (m.country === country) counts.set(m.league, (counts.get(m.league) ?? 0) + 1)
  }
  return [...counts]
    .map(([name, count]) => {
      const id = `${country}|${name}`
      return { id, name, country, count, isOutright: id.startsWith('sr:season:') }
    })
    .toSorted((a, b) => b.count - a.count)
}

/** Popular competitions with all-upcoming counts, from a fixed list, so they cost no extra request. */
export function popularTournaments(sport: string): Tournament[] {
  const matches = MATCHES.filter(inSport(sport))
  return [...new Set(MAJOR_TOURNAMENTS)].flatMap((name) => {
    const byCountry = Map.groupBy(
      matches.filter((m) => m.league === name),
      (m) => m.country,
    )
    return [...byCountry].map(([country, items]) => ({
      id: `${country}|${name}`,
      name,
      country,
      count: items.length,
      isOutright: false,
    }))
  })
}
