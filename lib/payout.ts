// Placeholder rates for review. Confirm both with counsel / finance before launch.
export const WINNINGS_TAX_RATE = 0.1
export const MOBILE_MONEY_TAX_RATE = 0.002

const MOBILE_MONEY_METHODS = new Set(['MTN MoMo', 'Orange Money', 'Mobile money'])

export const percent = (rate: number) => `${Math.round(rate * 1000) / 10}%`

export type PayoutBreakdown = {
  stake: number
  returns: number
  winnings: number
  boost: number
  tax: number
  net: number
}

/** Tax applies to winnings only (returns minus stake), after any boost is added. */
export function payoutBreakdown(stake: number, returns: number, boost = 0): PayoutBreakdown {
  const winnings = Math.max(0, returns - stake)
  const tax = Math.round(winnings * WINNINGS_TAX_RATE)
  return { stake, returns, winnings, boost: Math.min(boost, winnings), tax, net: returns - tax }
}

export function netPayout(stake: number | string, returns: number | string | null | undefined) {
  if (returns == null) return null
  return payoutBreakdown(Number(stake), Number(returns)).net
}

export function transferBreakdown(amount: number, method: string) {
  const rate = MOBILE_MONEY_METHODS.has(method) ? MOBILE_MONEY_TAX_RATE : 0
  const tax = Math.round(amount * rate)
  return { amount, rate, tax, net: amount - tax }
}
