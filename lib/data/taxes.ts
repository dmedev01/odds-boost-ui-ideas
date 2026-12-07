export type TaxBase = 'winnings' | 'deposit' | 'withdrawal'

/** One tax as configured in the backend. The UI shows exactly what this list contains, nothing more. */
export type ConfiguredTax = {
  id: string
  name: string
  /** Fraction, e.g. 0.1 for 10%. */
  rate: number
  appliesTo: TaxBase
}

// Stand-in for the backend tax configuration response. Replace with the API call when it is wired.
// Add a 'deposit' or 'withdrawal' entry here and it appears on the wallet screens automatically.
export const CONFIGURED_TAXES: ConfiguredTax[] = [
  { id: 'withholding', name: 'Withholding tax', rate: 0.1, appliesTo: 'winnings' },
]
