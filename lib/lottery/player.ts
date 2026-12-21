import 'server-only'
import { randomInt, randomUUID } from 'node:crypto'
import { formatMoney } from '@/lib/format'
import { getLotteryGame } from './catalogue'
import {
  isAllowedStake,
  isInstantGame,
  isLiveGame,
  NUMBER_RULES,
  type LotteryQuote,
  type LotteryTicket,
} from './games'

// Test service that follows the V7.9 player contract (quote -> entry with an
// Idempotency-Key -> ticket). Real tickets need the V8.0 FLEXBET login and
// wallet contract, so while LOTTERY_API_URL is set without it, buying is refused.

export const QUOTE_TTL_MS = 120_000

export function isTestService() {
  return !process.env.LOTTERY_API_URL
}

type Store = {
  quotes: Map<string, LotteryQuote & { userId: string }>
  entries: Map<string, { userId: string; ticket: LotteryTicket }>
  tickets: Map<string, LotteryTicket[]>
}

const g = globalThis as unknown as { __lotteryStore?: Store }
const store: Store = (g.__lotteryStore ??= { quotes: new Map(), entries: new Map(), tickets: new Map() })

export type LotteryError =
  | 'NOT_FOUND'
  | 'NOT_FOR_SALE'
  | 'BAD_STAKE'
  | 'BAD_NUMBERS'
  | 'QUOTE_EXPIRED'
  | 'SERVICE_UNAVAILABLE'

function nextDrawLabel(scheduleSummary: string, instant: boolean) {
  return instant ? 'Instant result' : scheduleSummary
}

export async function createQuote(
  userId: string,
  input: { gameCode: string; stakeXaf: number; numbers: number[] | null },
): Promise<{ ok: true; quote: LotteryQuote } | { ok: false; error: LotteryError }> {
  if (!isTestService()) return { ok: false, error: 'SERVICE_UNAVAILABLE' }
  const game = await getLotteryGame(input.gameCode)
  if (!game) return { ok: false, error: 'NOT_FOUND' }
  if (!game.directEntryAllowed || game.availability !== 'OPEN' || isLiveGame(game)) {
    return { ok: false, error: 'NOT_FOR_SALE' }
  }
  if (!isAllowedStake(game.stake, input.stakeXaf)) return { ok: false, error: 'BAD_STAKE' }

  const rule = NUMBER_RULES[game.code]
  let numbers: number[] | null = null
  if (rule) {
    const picked = input.numbers ?? []
    const unique = new Set(picked)
    const valid =
      picked.length === rule.count &&
      unique.size === rule.count &&
      picked.every((n) => Number.isInteger(n) && n >= 1 && n <= rule.max)
    if (!valid) return { ok: false, error: 'BAD_NUMBERS' }
    numbers = [...picked].sort((a, b) => a - b)
  }

  const quote: LotteryQuote = {
    quoteId: `quote-${randomUUID()}`,
    gameCode: game.code,
    stakeXaf: input.stakeXaf,
    numbers,
    drawLabel: nextDrawLabel(game.scheduleSummary, isInstantGame(game)),
    expiresAt: new Date(Date.now() + QUOTE_TTL_MS).toISOString(),
  }
  store.quotes.set(quote.quoteId, { ...quote, userId })
  return { ok: true, quote }
}

export async function submitEntry(
  userId: string,
  quoteId: string,
  idempotencyKey: string,
): Promise<{ ok: true; ticket: LotteryTicket } | { ok: false; error: LotteryError }> {
  if (!isTestService()) return { ok: false, error: 'SERVICE_UNAVAILABLE' }

  const replay = store.entries.get(idempotencyKey)
  if (replay) {
    return replay.userId === userId ? { ok: true, ticket: replay.ticket } : { ok: false, error: 'NOT_FOUND' }
  }

  const quote = store.quotes.get(quoteId)
  if (!quote || quote.userId !== userId) return { ok: false, error: 'NOT_FOUND' }
  if (Date.parse(quote.expiresAt) <= Date.now()) return { ok: false, error: 'QUOTE_EXPIRED' }

  const game = await getLotteryGame(quote.gameCode)
  if (!game) return { ok: false, error: 'NOT_FOUND' }

  let state: LotteryTicket['state'] = 'WAITING_DRAW'
  let prize: string | null = null
  if (isInstantGame(game)) {
    const won = randomInt(100) < 25
    state = won ? 'WON' : 'LOST'
    prize = won ? formatMoney(quote.stakeXaf * [2, 3, 5][randomInt(3)]) : null
  }

  const ticket: LotteryTicket = {
    ticketId: `LT-${randomUUID().slice(0, 8).toUpperCase()}`,
    gameCode: game.code,
    gameName: game.name,
    stakeXaf: quote.stakeXaf,
    numbers: quote.numbers,
    drawLabel: quote.drawLabel,
    state,
    prize,
    createdAt: new Date().toISOString(),
  }

  store.quotes.delete(quoteId)
  store.entries.set(idempotencyKey, { userId, ticket })
  store.tickets.set(userId, [ticket, ...(store.tickets.get(userId) ?? [])])
  return { ok: true, ticket }
}

export function listTickets(userId: string): LotteryTicket[] {
  return store.tickets.get(userId) ?? []
}

export interface LotteryResult {
  gameCode: string
  gameName: string
  drawnAt: string
  outcome: string
}

function sampleNumbers(seed: number) {
  const picked = new Set<number>()
  for (let k = 0; picked.size < 6; k++) picked.add(((seed * (k + 3) + k * 11) % 45) + 1)
  return [...picked].sort((a, b) => a - b)
}

/** Recent published results. The test service shows sample draws. */
export async function listResults(games: { code: string; name: string; category: string }[]): Promise<LotteryResult[]> {
  const day = 86_400_000
  const today = Math.floor(Date.now() / day) * day
  return games
    .filter((g) => g.category === 'SCHEDULED' || g.category === 'NUMBERS' || g.category === 'PROPERTY')
    .slice(0, 12)
    .map((g, i) => {
      const seed = [...g.code].reduce((a, c) => a + c.charCodeAt(0), 0)
      const outcome =
        g.code === 'JP25'
          ? `Numbers ${sampleNumbers(seed).join(' · ')}`
          : `Winning ticket ${g.code}-${String((seed * 97) % 100000).padStart(5, '0')}`
      return {
        gameCode: g.code,
        gameName: g.name,
        drawnAt: new Date(today - (i % 4) * day + 20 * 3_600_000).toISOString(),
        outcome,
      }
    })
}
