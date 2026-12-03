import { MAJOR_TOURNAMENTS, MATCHES, SPORTS, type Match } from '@/lib/data/sports'

// Stand-in for the backend's sport/event/topMatches/filter. In V4 the backend
// supplies the order, the HOT flag and the share of bets on each outcome.

export type Outcome = '1' | 'X' | '2'

export interface FeaturedMatch {
  match: Match
  hot: boolean
  /** Whole percentages of bets placed on each outcome; they add up to 100. */
  share: Partial<Record<Outcome, number>>
}

export interface FeaturedTab {
  sportId: string
  name: string
  matches: FeaturedMatch[]
}

const PER_TAB = 4
const MAX_TABS = 4
const MIN_PER_TAB = 2

function seed(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** Players lean towards favourites, so shares skew past the implied probability. */
export function betShare(odds: Match['odds']): FeaturedMatch['share'] {
  const outcomes = (['1', 'X', '2'] as const).filter((o) => odds[o] !== undefined)
  const weights = outcomes.map((o) => (1 / odds[o]!) ** 1.4)
  const total = weights.reduce((a, b) => a + b, 0)
  const pct = weights.map((w) => Math.round((w / total) * 100))
  const lead = pct.indexOf(Math.max(...pct))
  pct[lead] += 100 - pct.reduce((a, b) => a + b, 0)
  return Object.fromEntries(outcomes.map((o, i) => [o, pct[i]]))
}

export function featuredTabs(): FeaturedTab[] {
  const major = new Set(MAJOR_TOURNAMENTS)
  const volume = (m: Match) => (major.has(m.league) ? 1000 : 0) + (seed(m.id) % 1000)
  const upcoming = MATCHES.filter((m) => !m.live)

  return SPORTS.filter((s) => s.playable)
    .map((s) => ({
      sportId: s.id,
      name: s.name,
      matches: upcoming
        .filter((m) => m.sport === s.id)
        .sort((a, b) => volume(b) - volume(a))
        .slice(0, PER_TAB)
        .map((match, i) => ({ match, hot: i === 0, share: betShare(match.odds) })),
    }))
    .filter((t) => t.matches.length >= MIN_PER_TAB)
    .slice(0, MAX_TABS)
}
