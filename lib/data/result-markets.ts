import type { DictKey } from '@/lib/i18n/dictionaries'
import { outcomeOf, type MatchResult, type Outcome } from './results'

type T = (key: DictKey, vars?: Record<string, string | number>) => string

export interface SettledMarket {
  market: DictKey
  result: string
}

const DOUBLE_CHANCE: Record<Outcome, string> = { '1': '1X · 12', X: '1X · X2', '2': '12 · X2' }

/** Winning outcome of each market, derived from the final and half-time scores. Only for finished matches. */
export function settledMarkets(r: MatchResult, t: T): SettledMarket[] {
  if (r.status !== 'ft' || !r.score) return []
  const [h, a] = r.score
  const total = h + a
  const name = (o: Outcome) => (o === '1' ? r.home : o === '2' ? r.away : t('results.v.draw'))
  const ft = outcomeOf(r.score)
  const ht = r.halftime ? outcomeOf(r.halftime) : null
  const oddEven = t(total % 2 ? 'results.v.odd' : 'results.v.even')

  if (r.sport !== 'football') {
    const markets: SettledMarket[] = [
      { market: 'results.m.winner', result: name(ft) },
      { market: 'results.m.margin', result: t('results.v.by', { team: name(ft), n: Math.abs(h - a) }) },
      { market: 'results.m.totalPoints', result: String(total) },
      { market: 'results.m.oddEven', result: oddEven },
    ]
    if (ht) markets.push({ market: 'results.m.firstHalf', result: name(ht) })
    return markets
  }

  const markets: SettledMarket[] = [
    { market: 'results.m.1x2', result: name(ft) },
    { market: 'results.m.doubleChance', result: DOUBLE_CHANCE[ft] },
    { market: 'results.m.overUnder', result: t(total > 2.5 ? 'results.v.over' : 'results.v.under') },
    { market: 'results.m.btts', result: t(h > 0 && a > 0 ? 'results.v.yes' : 'results.v.no') },
    { market: 'results.m.correctScore', result: `${h}-${a}` },
    { market: 'results.m.totalGoals', result: String(total) },
    { market: 'results.m.oddEven', result: oddEven },
  ]
  if (r.halftime && ht) {
    const second: [number, number] = [h - r.halftime[0], a - r.halftime[1]]
    markets.push(
      { market: 'results.m.firstHalf', result: name(ht) },
      { market: 'results.m.secondHalf', result: name(outcomeOf(second)) },
      { market: 'results.m.htft', result: `${ht}/${ft}` },
    )
  }
  return markets
}
