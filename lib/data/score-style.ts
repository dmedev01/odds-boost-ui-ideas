import type { Locale } from '@/lib/i18n/dictionaries'
import type { Match } from './sports'

/**
 * goals: one running score (football, handball, rugby).
 * sets: games or points per set, winner decided on sets (tennis, volleyball, table tennis).
 * periods: points per quarter or period that add up to the total (basketball, ice hockey).
 */
export type ScoreStyle = 'goals' | 'sets' | 'periods'

const SET_SPORTS = new Set(['tennis', 'table-tennis', 'volleyball', 'beach-volley', 'badminton', 'squash'])

export function scoreStyle(match: Pick<Match, 'sport' | 'live'>): ScoreStyle {
  if (!match.live?.periods?.length) return 'goals'
  return SET_SPORTS.has(match.sport) ? 'sets' : 'periods'
}

/** Short column heading for one period in a scoreboard. */
export function periodLabel(sport: string, index: number) {
  if (sport === 'basketball') return `Q${index + 1}`
  if (sport === 'ice-hockey') return `P${index + 1}`
  return String(index + 1)
}

/** Where the match is right now, in the words each sport uses: "Set 2 · Game 4", "Q3 · 1'", "Half-time". */
export function phaseLabel(match: Match, locale: Locale): string {
  const live = match.live
  if (!live) return ''
  const L = (en: string, fr: string) => (locale === 'fr' ? fr : en)
  const style = scoreStyle(match)
  if (style === 'goals') return live.clock

  const periods = live.periods ?? []
  const n = periods.length
  if (live.break) {
    return match.sport === 'basketball' && n === 2 ? L('Half-time', 'Mi-temps') : L('Break', 'Pause')
  }
  if (match.sport === 'tennis') {
    const [a, b] = periods[n - 1] ?? [0, 0]
    return `Set ${n} · ${L('Game', 'Jeu')} ${a + b + 1}`
  }
  if (style === 'sets') return `Set ${n}`
  if (match.sport === 'basketball') return [`Q${n}`, live.clock].filter(Boolean).join(' · ')
  if (match.sport === 'ice-hockey') return [`${L('Period', 'Période')} ${n}`, live.clock].filter(Boolean).join(' · ')
  return [String(n), live.clock].filter(Boolean).join(' · ')
}

/** One line a screen reader can say instead of the columns of numbers. */
export function scoreSummary(match: Match): string {
  const live = match.live
  if (!live) return `${match.home} – ${match.away}`
  const base = `${match.home} ${live.score[0]}, ${match.away} ${live.score[1]}`
  if (scoreStyle(match) === 'goals') return base
  const parts = (live.periods ?? []).map((p) => p.join('-'))
  if (live.point) parts.push(live.point.join('-'))
  return `${base} (${parts.join(', ')})`
}
