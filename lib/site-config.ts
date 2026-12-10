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

// Per-client main market: NEXT_PUBLIC_HOME_FOCUS="virtuals" puts Virtuals first on the
// homepage and in the menus; anything else keeps the sports-first layout.
export const HOME_FOCUSES = ['sports', 'virtuals'] as const
export type HomeFocus = (typeof HOME_FOCUSES)[number]
export const FOCUS_COOKIE = 'wb_focus'

export function parseFocus(value: unknown): HomeFocus | null {
  return value === 'sports' || value === 'virtuals' ? value : null
}

export const CLIENT_FOCUS: HomeFocus = parseFocus(process.env.NEXT_PUBLIC_HOME_FOCUS) ?? 'sports'

/** The design-review cookie wins over the client setting; Virtuals focus needs Virtuals switched on. */
export function resolveFocus(cookieValue: unknown): HomeFocus {
  const focus = parseFocus(cookieValue) ?? CLIENT_FOCUS
  return focus === 'virtuals' && !isProductEnabled('virtuals') ? 'sports' : focus
}

export function isHrefEnabled(href: string) {
  const path = href.split('?')[0]
  if (path === REFERRAL_HREF || path.startsWith(`${REFERRAL_HREF}/`)) return REFERRAL_ENABLED
  if (path === PREDICTION_LEAGUE_HREF || path.startsWith(`${PREDICTION_LEAGUE_HREF}/`)) return PREDICTION_LEAGUE_ENABLED
  const product = OPTIONAL_PRODUCTS.find((p) => path === PRODUCT_HREF[p] || path.startsWith(`${PRODUCT_HREF[p]}/`))
  return !product || isProductEnabled(product)
}
