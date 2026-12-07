import { CONFIGURED_TAXES, type ConfiguredTax, type TaxBase } from '@/lib/data/taxes'

export const percent = (rate: number) => `${Math.round(rate * 1000) / 10}%`

export type TaxLine = ConfiguredTax & { amount: number }

export function taxesFor(base: TaxBase, taxes: ConfiguredTax[] = CONFIGURED_TAXES) {
  return taxes.filter((t) => t.appliesTo === base)
}

function applyTaxes(amount: number, base: TaxBase, taxes?: ConfiguredTax[]) {
  const lines: TaxLine[] = taxesFor(base, taxes).map((t) => ({ ...t, amount: Math.round(amount * t.rate) }))
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) }
}

export type PayoutBreakdown = {
  stake: number
  returns: number
  winnings: number
  boost: number
  taxes: TaxLine[]
  tax: number
  net: number
}

/** Winnings taxes apply to profit only (returns minus stake), after any boost is added. */
export function payoutBreakdown(stake: number, returns: number, boost = 0, taxes?: ConfiguredTax[]): PayoutBreakdown {
  const winnings = Math.max(0, returns - stake)
  const { lines, total } = applyTaxes(winnings, 'winnings', taxes)
  return { stake, returns, winnings, boost: Math.min(boost, winnings), taxes: lines, tax: total, net: returns - total }
}

export function netPayout(stake: number | string, returns: number | string | null | undefined) {
  if (returns == null) return null
  return payoutBreakdown(Number(stake), Number(returns)).net
}

export function transferBreakdown(amount: number, base: 'deposit' | 'withdrawal', taxes?: ConfiguredTax[]) {
  const { lines, total } = applyTaxes(amount, base, taxes)
  return { amount, taxes: lines, tax: total, net: amount - total }
}
