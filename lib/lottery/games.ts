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

export function hasStakeChoice(stake: LotteryStake) {
  return Boolean(stake && ('valuesXaf' in stake ? stake.valuesXaf.length > 1 : stake.maxXaf > stake.minXaf))
}
