export type LotteryCategory =
  | 'SCHEDULED'
  | 'PROPERTY'
  | 'WHEEL'
  | 'CLOSED_POOL'
  | 'CRASH'
  | 'PENALTY'
  | 'NUMBERS'
  | 'REWARD'
  | 'LOYALTY'

export type LotteryAvailability = 'OPEN' | 'CLOSED' | 'PAUSED' | 'SOLD_OUT' | 'REVIEW_REQUIRED' | 'DISABLED'

export type LotteryStake = { valuesXaf: number[] } | { minXaf: number; maxXaf: number; stepXaf: number } | null

export interface LotteryGame {
  code: string
  name: string
  category: LotteryCategory
  description: string
  prizeSummary: string
  scheduleSummary: string
  eligibilitySummary: string
  image: string
  imageAlt: string
  stake: LotteryStake
  availability: LotteryAvailability
  directEntryAllowed: boolean
}

export type LotteryGroup = 'draws' | 'instant' | 'property'

export const LOTTERY_GROUPS: { id: LotteryGroup; label: string; categories: LotteryCategory[] }[] = [
  { id: 'draws', label: 'Draws', categories: ['SCHEDULED', 'NUMBERS'] },
  { id: 'instant', label: 'Instant & crash', categories: ['WHEEL', 'CLOSED_POOL', 'CRASH', 'PENALTY'] },
  { id: 'property', label: 'Property', categories: ['PROPERTY'] },
]

export function groupOf(game: LotteryGame): LotteryGroup | null {
  return LOTTERY_GROUPS.find((g) => g.categories.includes(game.category))?.id ?? null
}

/** The lowest ticket price, or null when the game has no ticket of its own. */
export function lowestStake(stake: LotteryStake): number | null {
  if (!stake) return null
  return 'valuesXaf' in stake ? Math.min(...stake.valuesXaf) : stake.minXaf
}

/** Games where the player picks their own numbers. */
export const NUMBER_RULES: Record<string, { count: number; max: number }> = {
  JP25: { count: 6, max: 45 },
}

/** Live games (crash, penalty) are played round by round, not bought as a draw ticket. */
export function isLiveGame(game: Pick<LotteryGame, 'category'>) {
  return game.category === 'CRASH' || game.category === 'PENALTY'
}

export function isInstantGame(game: Pick<LotteryGame, 'category'>) {
  return game.category === 'WHEEL' || game.category === 'CLOSED_POOL'
}

export function stakeOptions(stake: LotteryStake): number[] {
  if (!stake) return []
  if ('valuesXaf' in stake) return stake.valuesXaf
  const out: number[] = []
  for (let v = stake.minXaf; v <= stake.maxXaf && out.length < 8; v += stake.stepXaf) out.push(v)
  return out
}

export function isAllowedStake(stake: LotteryStake, value: number) {
  if (!stake || !Number.isInteger(value)) return false
  if ('valuesXaf' in stake) return stake.valuesXaf.includes(value)
  return value >= stake.minXaf && value <= stake.maxXaf && (value - stake.minXaf) % stake.stepXaf === 0
}

export type LotteryTicketState = 'WAITING_DRAW' | 'WON' | 'LOST' | 'PROCESSING'

export interface LotteryTicket {
  ticketId: string
  gameCode: string
  gameName: string
  stakeXaf: number
  numbers: number[] | null
  drawLabel: string
  state: LotteryTicketState
  prize: string | null
  createdAt: string
}

export interface LotteryQuote {
  quoteId: string
  gameCode: string
  stakeXaf: number
  numbers: number[] | null
  drawLabel: string
  expiresAt: string
}

export function hasStakeChoice(stake: LotteryStake) {
  return Boolean(stake && ('valuesXaf' in stake ? stake.valuesXaf.length > 1 : stake.maxXaf > stake.minXaf))
}
