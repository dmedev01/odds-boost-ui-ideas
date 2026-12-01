export type VirtualType = 'crash' | 'sports'

export const VIRTUAL_TYPES: { id: VirtualType; label: string }[] = [
  { id: 'crash', label: 'Crash' },
  { id: 'sports', label: 'Virtual sports' },
]

export interface VirtualProvider {
  slug: string
  name: string
  initials: string
}

export interface VirtualTitle {
  slug: string
  name: string
  provider: string
  type: VirtualType
  image: string
  hasDemo: boolean
  available: boolean
}

/** Provider order is fixed here until the back office decides (most played vs. set order). */
export const VIRTUAL_PROVIDERS: VirtualProvider[] = [
  { slug: 'euro-virtuals', name: 'Euro Virtuals', initials: 'EV' },
  { slug: 'spribe', name: 'Spribe', initials: 'S' },
  { slug: 'provider', name: 'Provider TBC', initials: '?' },
]

export const VIRTUAL_TITLES: VirtualTitle[] = [
  { slug: 'virtual-league', name: 'Virtual League', provider: 'euro-virtuals', type: 'sports', image: '/images/virtuals/football.jpg', hasDemo: true, available: true },
  { slug: 'swift-league', name: 'Swift League', provider: 'euro-virtuals', type: 'sports', image: '/images/virtuals/swift.jpg', hasDemo: true, available: true },
  { slug: 'instant-football', name: 'Instant Football (EPL)', provider: 'euro-virtuals', type: 'sports', image: '/images/virtuals/instant.jpg', hasDemo: true, available: true },
  { slug: 'euro-world-cup', name: 'Euro World Cup', provider: 'euro-virtuals', type: 'sports', image: '/images/virtuals/worldcup.jpg', hasDemo: true, available: true },
  { slug: 'euro-crash', name: 'Euro Crash', provider: 'euro-virtuals', type: 'crash', image: '/images/virtuals/crash.jpg', hasDemo: true, available: true },
  { slug: 'aviator', name: 'Aviator', provider: 'spribe', type: 'crash', image: '/images/virtuals/plane.jpg', hasDemo: true, available: true },
  { slug: 'aviara', name: 'AviaRa', provider: 'provider', type: 'crash', image: '/images/virtuals/plane.jpg', hasDemo: false, available: true },
]

export function parseVirtualType(value: unknown): VirtualType | null {
  return value === 'crash' || value === 'sports' ? value : null
}

export function getProvider(slug: string) {
  return VIRTUAL_PROVIDERS.find((p) => p.slug === slug) ?? null
}

export function getProviderTitles(slug: string) {
  return VIRTUAL_TITLES.filter((t) => t.provider === slug)
}

export function getTitle(providerSlug: string, titleSlug: string) {
  return VIRTUAL_TITLES.find((t) => t.provider === providerSlug && t.slug === titleSlug) ?? null
}

export function titleHref(title: Pick<VirtualTitle, 'provider' | 'slug'>, demo = false) {
  return `/virtuals/${title.provider}/${title.slug}${demo ? '?mode=demo' : ''}`
}

/** Only same-site paths are allowed as a post-login destination. */
export function safeNextPath(value: unknown) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') ? value : null
}
