export const BET_PRODUCTS = [
  { value: 'sports', label: 'Sports' },
  { value: 'jackpot', label: 'Jackpot' },
  { value: 'hippique', label: 'Hippique' },
  { value: 'lottery', label: 'Lottery' },
  { value: 'instant', label: 'Instant' },
] as const

export const BET_STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
] as const

export const BET_PERIODS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'custom', label: 'Choose dates' },
] as const

export type BetProduct = (typeof BET_PRODUCTS)[number]['value']
export type BetStatus = (typeof BET_STATUSES)[number]['value']
export type BetPeriod = (typeof BET_PERIODS)[number]['value']

export type BetFilters = {
  product?: BetProduct
  status?: BetStatus
  period?: BetPeriod
  from?: string
  to?: string
}

export type BetQuery = {
  product?: BetProduct
  status?: BetStatus
  since?: Date
  until?: Date
}

// Cameroon is UTC+1 all year (no DST), so day boundaries are fixed.
const CAMEROON_OFFSET = '+01:00'
const DAY_MS = 86_400_000
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

type Params = Record<string, string | string[] | undefined>

function pick<T extends string>(raw: Params[string], allowed: readonly { value: T }[]): T | undefined {
  const v = Array.isArray(raw) ? raw[0] : raw
  return allowed.find((o) => o.value === v)?.value
}

function validDate(raw: Params[string]): string | undefined {
  const v = Array.isArray(raw) ? raw[0] : raw
  if (!v || !ISO_DATE.test(v)) return undefined
  return Number.isNaN(new Date(`${v}T00:00:00${CAMEROON_OFFSET}`).getTime()) ? undefined : v
}

export function parseBetFilters(params: Params): BetFilters {
  const period = pick(params.period, BET_PERIODS)
  return {
    product: pick(params.product, BET_PRODUCTS),
    status: pick(params.status, BET_STATUSES),
    period,
    from: period === 'custom' ? validDate(params.from) : undefined,
    to: period === 'custom' ? validDate(params.to) : undefined,
  }
}

function startOfCameroonDay(now: Date) {
  const local = new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 10)
  return new Date(`${local}T00:00:00${CAMEROON_OFFSET}`)
}

export function toBetQuery(f: BetFilters, now = new Date()): BetQuery {
  const q: BetQuery = { product: f.product, status: f.status }
  const today = startOfCameroonDay(now)
  if (f.period === 'today') q.since = today
  if (f.period === '7d') q.since = new Date(today.getTime() - 6 * DAY_MS)
  if (f.period === '30d') q.since = new Date(today.getTime() - 29 * DAY_MS)
  if (f.period === 'custom') {
    if (f.from) q.since = new Date(`${f.from}T00:00:00${CAMEROON_OFFSET}`)
    if (f.to) q.until = new Date(new Date(`${f.to}T00:00:00${CAMEROON_OFFSET}`).getTime() + DAY_MS)
  }
  return q
}

export function hasActiveFilters(f: BetFilters) {
  return Boolean(f.product || f.status || f.period)
}
