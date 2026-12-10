import type { Metadata } from 'next'
import { BetHistory } from '@/components/account/bet-history'
import type { LegStatus, StoredLeg } from '@/components/account/sports-ticket-details'
import { JACKPOT, JACKPOT_EVENTS, type JackpotOutcome, type JackpotPick } from '@/lib/data/jackpot'
import type { BetRow } from '@/lib/wallet'

export const metadata: Metadata = { title: 'Ticket states', robots: { index: false } }

const at = (iso: string) => new Date(iso).getTime()

function leg(
  eventLabel: string,
  pickLabel: string,
  odds: number,
  startsAt: string,
  status?: LegStatus,
  score?: string,
): StoredLeg {
  return {
    eventLabel,
    marketLabel: 'Match result (1X2)',
    pickLabel,
    odds,
    startsAt: at(startsAt),
    result: status ? { status, score } : undefined,
  }
}

function ticket(
  id: string,
  betType: string,
  status: string,
  stake: number,
  legs: StoredLeg[],
  createdAt: string,
  reference: string,
  product = 'sports',
): BetRow {
  const totalOdds = legs.reduce((t, l) => t * (l.result?.status === 'void' ? 1 : (l.odds ?? 1)), 1)
  return {
    id,
    product,
    betType,
    status,
    stake: String(stake),
    totalOdds: totalOdds.toFixed(2),
    potentialWin: String(Math.round(stake * totalOdds)),
    reference,
    createdAt: new Date(createdAt),
    selections: legs,
  } as unknown as BetRow
}

const SINGLE_OPEN = ticket(
  's1',
  'Single',
  'open',
  1000,
  [leg('Gamba Osaka vs Urawa Red Diamonds', 'Gamba Osaka', 3.05, '2026-12-13T10:00:00Z')],
  '2026-12-09T07:43:00Z',
  '078569846906',
)

const SINGLE_WON = ticket(
  's2',
  'Single',
  'won',
  2000,
  [leg('Kyoto Sanga vs Sanfrecce Hiroshima', 'Kyoto Sanga', 4.0, '2026-12-06T09:00:00Z', 'won', '2-1')],
  '2026-12-05T18:12:00Z',
  '412339870115',
)

const MULTIPLE_PART = ticket(
  'm1',
  'Multiple (4)',
  'open',
  1000,
  [
    leg('Gamba Osaka vs Urawa Red Diamonds', 'Draw', 3.45, '2026-12-08T10:00:00Z', 'won', '1-1'),
    leg('Machida Zelvia vs Tokyo Verdy', 'Draw', 4.6, '2026-12-08T11:00:00Z', 'won', '0-0'),
    leg('Kyoto Sanga vs Sanfrecce Hiroshima', 'Kyoto Sanga', 4.0, '2026-12-13T09:00:00Z'),
    leg('Kashiwa Reysol vs Fagiano Okayama', 'Draw', 4.3, '2026-12-13T11:30:00Z'),
  ],
  '2026-12-07T07:44:00Z',
  '554666799728',
)

const MULTIPLE_LOST = ticket(
  'm2',
  'Multiple (5)',
  'lost',
  400,
  [
    leg('Queens Park Rangers vs Wolverhampton Wanderers', 'Queens Park Rangers', 3.3, '2026-12-06T15:00:00Z', 'won', '2-0'),
    leg('Millwall FC vs Sheffield United FC', 'Draw', 3.25, '2026-12-06T15:00:00Z', 'lost', '2-1'),
    leg('Blackburn Rovers vs Norwich City FC', 'Draw', 3.35, '2026-12-06T15:00:00Z', 'void'),
    leg('Birmingham City vs Watford FC', 'Draw', 4.8, '2026-12-06T17:30:00Z', 'won', '1-1'),
    leg('Hull City vs Stoke City', 'Hull City', 2.4, '2026-12-07T13:00:00Z', 'lost', '0-1'),
  ],
  '2026-12-05T16:44:00Z',
  '326176262797',
)

const JACKPOT_PICKS: JackpotPick[][] = [
  ['1'], ['1', 'X'], ['2'], ['1'], ['X'], ['1'], ['1', '2'], ['1'], ['1'], ['X', '2'], ['1'], ['1'], ['1'], ['1', 'X'], ['2'],
]
const JACKPOT_PLAYED: [string, JackpotPick][] = [
  ['2-1', '1'], ['1-1', 'X'], ['2-0', '1'], ['3-0', '1'], ['0-1', '2'], ['2-0', '1'], ['1-3', '2'],
]
const jackpotResults: Record<string, JackpotOutcome> = Object.fromEntries(
  JACKPOT_EVENTS.slice(0, JACKPOT_PLAYED.length).map((e, i) => [
    e.id,
    { score: JACKPOT_PLAYED[i][0], result: JACKPOT_PLAYED[i][1] },
  ]),
)
const lines = JACKPOT_PICKS.reduce((n, p) => n * p.length, 1)
const JACKPOT_TICKET = {
  id: 'j1',
  product: 'jackpot',
  betType: `${JACKPOT.name} · ${lines} lines`,
  status: 'open',
  stake: String(lines * JACKPOT.linePrice),
  potentialWin: String(JACKPOT.pool),
  reference: '719429579440',
  createdAt: new Date('2026-12-04T08:42:00Z'),
  selections: JACKPOT_EVENTS.map((e, i) => ({
    eventId: e.id,
    eventLabel: `${e.home} vs ${e.away}`,
    pickLabel: JACKPOT_PICKS[i].join(' / '),
  })),
} as unknown as BetRow

const vleg = (round: string, ...args: Parameters<typeof leg>): StoredLeg => ({ ...leg(...args), round })

const VIRTUAL_MULTIPLE = ticket(
  'v1',
  'Virtual League · Multiple (3)',
  'won',
  500,
  [
    vleg('48213', 'Manchester Reds vs London Blues', 'Manchester Reds', 1.85, '2026-12-10T13:05:00Z', 'won', '2-0'),
    vleg('48213', 'Madrid Whites vs Barcelona Stripes', 'Draw', 3.4, '2026-12-10T13:05:00Z', 'won', '1-1'),
    vleg('48214', 'Milan Blacks vs Turin Zebras', 'Turin Zebras', 2.6, '2026-12-10T13:08:00Z', 'won', '0-2'),
  ],
  '2026-12-10T13:02:00Z',
  '880412650031',
  'virtual',
)

const VIRTUAL_OPEN = ticket(
  'v2',
  'Instant Football (EPL) · Single',
  'open',
  1000,
  [vleg('7731', 'Liverpool Reds vs Everton Blues', 'Liverpool Reds', 1.72, '2026-12-10T14:20:00Z')],
  '2026-12-10T14:18:00Z',
  '880412650177',
  'virtual',
)

function crashTicket(
  id: string,
  status: string,
  stake: number,
  round: { roundId: string; cashOutAt?: number; crashPoint?: number; autoCashOut?: number },
  createdAt: string,
  reference: string,
): BetRow {
  return {
    id,
    product: 'virtual',
    betType: 'Aviator',
    status,
    stake: String(stake),
    potentialWin: round.cashOutAt ? String(Math.round(stake * round.cashOutAt)) : null,
    reference,
    createdAt: new Date(createdAt),
    selections: [{ kind: 'crash', game: 'Aviator · Spribe', ...round }],
  } as unknown as BetRow
}

const AVIATOR_WON = crashTicket(
  'c1',
  'won',
  1000,
  { roundId: '3 918 204', cashOutAt: 2.35, crashPoint: 4.1 },
  '2026-12-10T12:41:00Z',
  'AV-3918204-1',
)

const AVIATOR_LOST = crashTicket(
  'c2',
  'lost',
  500,
  { roundId: '3 918 233', crashPoint: 1.12, autoCashOut: 1.5 },
  '2026-12-10T12:47:00Z',
  'AV-3918233-1',
)

export default function TicketStatesPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black">Ticket states</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Design review: sports, jackpot and Virtuals tickets with per-pick outcomes. Tap a ticket button to open its
          details.
        </p>
      </div>
      <BetHistory
        bets={[
          VIRTUAL_OPEN,
          AVIATOR_LOST,
          AVIATOR_WON,
          VIRTUAL_MULTIPLE,
          SINGLE_OPEN,
          MULTIPLE_PART,
          JACKPOT_TICKET,
          MULTIPLE_LOST,
          SINGLE_WON,
        ]}
        jackpotResults={jackpotResults}
      />
    </div>
  )
}
