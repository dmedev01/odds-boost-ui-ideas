import type { Metadata } from 'next'
import { BetHistory } from '@/components/account/bet-history'
import { StateSwitcher, pickState, type StatePageProps } from '@/components/v4/ui-states'
import { JACKPOT, JACKPOT_EVENTS, type JackpotOutcome, type JackpotPick } from '@/lib/data/jackpot'
import type { BetRow } from '@/lib/wallet'

export const metadata: Metadata = { title: 'Jackpot ticket states', robots: { index: false } }

const STATES = [
  { id: 'open', label: 'Open · none played', uc: 'JPT-001' },
  { id: 'in-play', label: 'Part played', uc: 'JPT-002' },
  { id: 'won', label: 'Won · 13/15', uc: 'JPT-003' },
  { id: 'lost', label: 'Lost', uc: 'JPT-004' },
] as const

const PICKS: JackpotPick[][] = [
  ['1'], ['1', 'X'], ['2'], ['1'], ['X'], ['1'], ['1', '2'], ['1'], ['1'], ['X', '2'], ['1'], ['1'], ['1'], ['1', 'X'], ['2'],
]
const RESULTS: [string, JackpotPick][] = [
  ['2-1', '1'], ['1-1', 'X'], ['0-2', '2'], ['3-0', '1'], ['0-1', '2'], ['2-0', '1'], ['1-3', '2'], ['2-2', 'X'],
  ['1-0', '1'], ['0-0', 'X'], ['2-1', '1'], ['3-1', '1'], ['2-0', '1'], ['1-1', 'X'], ['1-2', '2'],
]

function resultsFor(state: string): Record<string, JackpotOutcome> {
  const played = state === 'open' ? 0 : state === 'in-play' ? 9 : 15
  const out: Record<string, JackpotOutcome> = {}
  JACKPOT_EVENTS.slice(0, played).forEach((e, i) => {
    out[e.id] = { score: RESULTS[i][0], result: RESULTS[i][1] }
  })
  if (state === 'lost') {
    out[JACKPOT_EVENTS[2].id] = { score: '2-0', result: '1' }
    out[JACKPOT_EVENTS[8].id] = { score: '0-1', result: '2' }
    out[JACKPOT_EVENTS[11].id] = { cancelled: true }
  }
  return out
}

export default async function JackpotTicketStatesPage({ searchParams }: StatePageProps) {
  const { state: requested } = await searchParams
  const state = pickState(STATES, requested).id
  const lines = PICKS.reduce((n, p) => n * p.length, 1)

  const bet = {
    id: 'demo',
    product: 'jackpot',
    betType: `${JACKPOT.name} · ${lines} lines`,
    status: state === 'won' ? 'won' : state === 'lost' ? 'lost' : 'open',
    stake: String(lines * JACKPOT.linePrice),
    potentialWin: state === 'won' ? '250000' : String(JACKPOT.pool),
    reference: '573607665468',
    createdAt: new Date('2026-12-04T21:53:00'),
    selections: JACKPOT_EVENTS.map((e, i) => ({ eventId: e.id, eventLabel: `${e.home} vs ${e.away}`, pickLabel: PICKS[i].join(' / ') })),
  } as unknown as BetRow

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <StateSwitcher states={STATES} current={state} basePath="/my-bets/jackpot-states" />
      <BetHistory bets={[bet]} jackpotResults={resultsFor(state)} />
    </div>
  )
}
