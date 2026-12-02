import { MATCHES } from './sports'

export const RESULTS_TZ = 'Africa/Douala'
export const RESULT_DAYS = 7

export type ResultStatus = 'ft' | 'postponed' | 'abandoned'

export interface MatchResult {
  id: string
  sport: string
  league: string
  country: string
  home: string
  away: string
  startsAt: number
  dayKey: string
  status: ResultStatus
  score?: [number, number]
  halftime?: [number, number]
}

export interface ResultDay {
  key: string
  offset: number
  noon: number
}

const HOUR = 3_600_000
const DAY = 24 * HOUR
const MATCH_LENGTH: Record<string, number> = { football: 115 * 60_000, basketball: 140 * 60_000 }

export const resultDayKey = (t: number) => new Intl.DateTimeFormat('en-CA', { timeZone: RESULTS_TZ }).format(t)

/** Cameroon has no daylight saving, so local midnight is always 23:00 UTC the day before. */
function localMidnight(now: number) {
  const [y, m, d] = resultDayKey(now).split('-').map(Number)
  return Date.UTC(y, m - 1, d) - HOUR
}

function seeded(seed: string) {
  let x = 2166136261
  for (const c of seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619)
  x >>>= 0
  if (x === 0) x = 1
  return () => {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    x >>>= 0
    return x / 4294967296
  }
}

const GOAL_WEIGHTS = [0.26, 0.34, 0.23, 0.1, 0.05, 0.02]

function goals(rand: () => number, favourite: boolean) {
  let r = rand()
  let n = 0
  for (const w of GOAL_WEIGHTS) {
    if (r < w) break
    r -= w
    n++
  }
  return favourite && rand() < 0.35 ? n + 1 : n
}

function footballScore(rand: () => number, homeFavourite: boolean) {
  const full: [number, number] = [goals(rand, homeFavourite), goals(rand, !homeFavourite)]
  const firstHalf = (n: number) => Array.from({ length: n }).filter(() => rand() < 0.45).length
  return { score: full, halftime: [firstHalf(full[0]), firstHalf(full[1])] as [number, number] }
}

function basketballScore(rand: () => number) {
  const home = 76 + Math.floor(rand() * 38)
  let away = 76 + Math.floor(rand() * 38)
  if (away === home) away += 1 + Math.floor(rand() * 5)
  const half = (n: number) => Math.round(n * (0.46 + rand() * 0.08))
  return { score: [home, away] as [number, number], halftime: [half(home), half(away)] as [number, number] }
}

export function resultDays(now = Date.now()): ResultDay[] {
  const midnight = localMidnight(now)
  return Array.from({ length: RESULT_DAYS }, (_, offset) => {
    const noon = midnight - offset * DAY + 12 * HOUR
    return { key: resultDayKey(noon), offset, noon }
  })
}

/** Finished events for the last seven Cameroon days, newest first. */
export function getResults(now = Date.now()): MatchResult[] {
  const midnight = localMidnight(now)
  const results: MatchResult[] = []

  for (const m of MATCHES) {
    const rand = seeded(m.id)
    const offset = Math.floor(rand() * RESULT_DAYS)
    const slot = Math.floor(rand() * 43)
    const startsAt = midnight - offset * DAY + 12 * HOUR + slot * 15 * 60_000
    if (startsAt + (MATCH_LENGTH[m.sport] ?? 2 * HOUR) > now) continue

    const roll = rand()
    const status: ResultStatus = offset > 0 && roll < 0.03 ? 'postponed' : offset > 0 && roll < 0.04 ? 'abandoned' : 'ft'
    const played =
      status === 'ft' ? (m.sport === 'basketball' ? basketballScore(rand) : footballScore(rand, m.odds['1'] <= m.odds['2'])) : null

    results.push({
      id: `r-${m.id}`,
      sport: m.sport,
      league: m.league,
      country: m.country,
      home: m.home,
      away: m.away,
      startsAt,
      dayKey: resultDayKey(startsAt),
      status,
      score: played?.score,
      halftime: played?.halftime,
    })
  }

  return results.sort((a, b) => b.startsAt - a.startsAt)
}

export type Outcome = '1' | 'X' | '2'

export function outcomeOf([home, away]: [number, number]): Outcome {
  return home > away ? '1' : home < away ? '2' : 'X'
}
