export const OPTIONAL_PRODUCTS = ['jackpot', 'hippique', 'virtuals', 'lotteries'] as const
export type ProductId = (typeof OPTIONAL_PRODUCTS)[number]

export const PRODUCT_HREF: Record<ProductId, string> = {
  jackpot: '/jackpot',
  hippique: '/hippique',
  virtuals: '/virtuals',
  lotteries: '/lotteries',
}

// Per-client switch, e.g. NEXT_PUBLIC_PRODUCTS="jackpot,virtuals" or "none".
// Unset keeps every product on. Read as a literal so Next.js inlines it on the client too.
function parseProducts(raw: string | undefined): ProductId[] {
  if (!raw?.trim()) return [...OPTIONAL_PRODUCTS]
  const wanted = new Set(raw.split(',').map((s) => s.trim().toLowerCase()))
  return OPTIONAL_PRODUCTS.filter((p) => wanted.has(p))
}

export const ENABLED_PRODUCTS: readonly ProductId[] = parseProducts(process.env.NEXT_PUBLIC_PRODUCTS)

export function isProductEnabled(id: ProductId) {
  return ENABLED_PRODUCTS.includes(id)
}

// Prediction League switch, matching V2's B_ENABLE_PREDICTION_LEAGUE. On unless
// NEXT_PUBLIC_PREDICTION_LEAGUE="off"; when off, its menu items and home slide disappear.
export const PREDICTION_LEAGUE_HREF = '/prediction-league'
export const PREDICTION_LEAGUE_ENABLED = process.env.NEXT_PUBLIC_PREDICTION_LEAGUE !== 'off'

// Referral switch. Mirror the back-office referral bonus flag here: when it is off,
// NEXT_PUBLIC_REFERRAL="off" hides every "Refer a friend" entry point.
export const REFERRAL_HREF = '/refer'
export const REFERRAL_ENABLED = process.env.NEXT_PUBLIC_REFERRAL !== 'off'

// Virtuals on the homepage: NEXT_PUBLIC_HOME_VIRTUALS="on" leads the slider with the featured
// game and swaps the quick links for a Hot games row. Off by default; needs Virtuals switched on.
export function showVirtualsOnHome() {
  return process.env.NEXT_PUBLIC_HOME_VIRTUALS === 'on' && isProductEnabled('virtuals')
}

export function isHrefEnabled(href: string) {
  const path = href.split('?')[0]
  if (path === REFERRAL_HREF || path.startsWith(`${REFERRAL_HREF}/`)) return REFERRAL_ENABLED
  if (path === PREDICTION_LEAGUE_HREF || path.startsWith(`${PREDICTION_LEAGUE_HREF}/`)) return PREDICTION_LEAGUE_ENABLED
  const product = OPTIONAL_PRODUCTS.find((p) => path === PRODUCT_HREF[p] || path.startsWith(`${PRODUCT_HREF[p]}/`))
  return !product || isProductEnabled(product)
}
