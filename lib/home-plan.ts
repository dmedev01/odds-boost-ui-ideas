import { BOOSTS, MAJOR_TOURNAMENTS, MATCHES, SPORTS, type Match } from '@/lib/data/sports'
import { topCompetitions } from '@/lib/sports-catalog'
import { ENABLED_PRODUCTS, OPTIONAL_PRODUCTS, PREDICTION_LEAGUE_ENABLED, type ProductId } from '@/lib/site-config'

// The home page always fills the same amount of space. Each product a client
// turns off hands its share to sports content, so a sports-only client gets a
// full page instead of holes.
const TILE_SLOTS = 4
const BASE_MATCH_ROWS = 10
const ROWS_PER_MISSING_PRODUCT = 4
const MAX_SECTION_ROWS = 6
const MIN_SECTION_ROWS = 3

export type HomeTile =
  | { kind: 'product'; id: ProductId }
  | { kind: 'predictionLeague' }
  | { kind: 'live'; count: number }
  | { kind: 'boosts'; count: number }
  | { kind: 'league'; league: string; sport: string; count: number }

export interface LeagueSummary {
  name: string
  sport: string
  count: number
  country?: string
  label?: string
}

export type HomeSection =
  | {
      kind: 'matches'
      key: string
      title: { key: 'home.liveNow' | 'home.topFootball' } | { text: string }
      href: string
      matches: Match[]
      live?: boolean
      sportId?: string
    }
  | { kind: 'leagues'; leagues: LeagueSummary[] }

export interface HomePlan {
  tiles: HomeTile[]
  sections: HomeSection[]
}

function leaguesByDepth(matches: Match[]): LeagueSummary[] {
  const byName = new Map<string, LeagueSummary>()
  for (const m of matches) {
    const entry = byName.get(m.league)
    if (entry) entry.count += 1
    else byName.set(m.league, { name: m.league, sport: m.sport, count: 1 })
  }
  const major = new Set(MAJOR_TOURNAMENTS)
  return [...byName.values()]
    .sort((a, b) => Number(major.has(b.name)) - Number(major.has(a.name)) || b.count - a.count)
}

export function planHome(
  enabled: readonly ProductId[] = ENABLED_PRODUCTS,
  predictionLeague: boolean = PREDICTION_LEAGUE_ENABLED,
): HomePlan {
  const missing = OPTIONAL_PRODUCTS.length - enabled.length
  const live = MATCHES.filter((m) => m.live)
  const upcoming = MATCHES.filter((m) => !m.live).sort((a, b) => a.startsAt - b.startsAt)
  const leagues = leaguesByDepth(upcoming)

  const tiles: HomeTile[] = enabled.map((id) => ({ kind: 'product', id }))
  if (predictionLeague) tiles.push({ kind: 'predictionLeague' })
  const fillers: HomeTile[] = [
    ...(live.length > 0 ? [{ kind: 'live', count: live.length } as const] : []),
    ...(BOOSTS.length > 0 ? [{ kind: 'boosts', count: BOOSTS.length } as const] : []),
    ...leagues.map((l) => ({ kind: 'league', league: l.name, sport: l.sport, count: l.count }) as const),
  ]
  while (tiles.length < TILE_SLOTS && fillers.length > 0) tiles.push(fillers.shift()!)
  // Phones show tiles two per row, so an odd count would leave a hole.
  if (tiles.length % 2 === 1 && fillers.length > 0) tiles.push(fillers.shift()!)
  const tiledLeagues = new Set(tiles.flatMap((t) => (t.kind === 'league' ? [t.league] : [])))

  const candidates: Omit<Extract<HomeSection, { kind: 'matches' }>, 'kind'>[] = [
    { key: 'live', title: { key: 'home.liveNow' }, href: '/live', matches: live, live: true },
    { key: 'football', title: { key: 'home.topFootball' }, href: '/sports', matches: upcoming.filter((m) => m.sport === 'football'), sportId: 'football' },
    ...leagues.map((l) => ({
      key: `league:${l.name}`,
      title: { text: l.name },
      sportId: l.sport,
      href: `/sports?league=${encodeURIComponent(l.name)}`,
      matches: upcoming.filter((m) => m.league === l.name),
    })),
    ...SPORTS.filter((s) => s.playable && s.id !== 'football').map((s) => ({
      key: `sport:${s.id}`,
      title: { text: s.name },
      sportId: s.id,
      href: `/sports?sport=${s.id}`,
      matches: upcoming.filter((m) => m.sport === s.id),
    })),
  ]

  let budget = BASE_MATCH_ROWS + missing * ROWS_PER_MISSING_PRODUCT
  const used = new Set<string>()
  const sections: HomeSection[] = []

  for (const c of candidates) {
    if (budget < MIN_SECTION_ROWS) break
    const fresh = c.matches.filter((m) => !used.has(m.id))
    const rows = fresh.slice(0, Math.min(MAX_SECTION_ROWS, budget))
    if (rows.length < (c.live ? 1 : MIN_SECTION_ROWS)) continue
    rows.forEach((m) => used.add(m.id))
    sections.push({ kind: 'matches', ...c, matches: rows })
    budget -= rows.length
  }

  const chips: LeagueSummary[] = topCompetitions('all')
    .filter((c) => !tiledLeagues.has(c.name))
    .map((c) => ({ name: c.name, sport: c.sport, count: c.count, country: c.country, label: c.label }))
  if (missing > 0 && chips.length >= 4) {
    sections.splice(Math.min(1, sections.length), 0, { kind: 'leagues', leagues: chips })
  }

  return { tiles, sections }
}
