// Sample banners shaped like V2's `/v2/sport/sliders?channel_id=<placement>` feed.
// Each banner keeps its headline and terms as real text so they stay readable on
// phone, translatable and available to screen readers. The image is decorative.
export type BannerPlacement = 'LPB' | 'RPB' | 'REGISTRATION' | 'JACKPOT_LPB' | 'JACKPOT_RPB' | 'ACC_LPB' | 'RESULTS'

export interface Banner {
  id: string
  placement: BannerPlacement
  eyebrow: string
  title: string
  highlight: string
  terms: string
  cta: { label: string; href: string }
  image: string
  imageKb: number
}

export const BANNERS: Banner[] = [
  {
    id: 'welcome',
    placement: 'LPB',
    eyebrow: 'New players',
    title: 'Wanda Double-Plus',
    highlight: '200% first deposit bonus',
    terms: 'New customers only · First deposit · 21+ · Terms apply',
    cta: { label: 'Join now', href: '/sign-up' },
    image: '/images/hero-football.png',
    imageKb: 380,
  },
  {
    id: 'friday',
    placement: 'LPB',
    eyebrow: 'Every Friday',
    title: 'Friday Bonanza',
    highlight: '100% back as a free bet, up to 10,000 FCFA',
    terms: 'Friday sports tickets from 500 FCFA · 3+ picks, each at odds 1.40+',
    cta: { label: 'See terms', href: '/promotions' },
    image: '/images/banners/friday.png',
    imageKb: 320,
  },
  {
    id: 'accumulator',
    placement: 'LPB',
    eyebrow: 'Sports',
    title: 'Accumulator Bonus',
    highlight: 'Up to 50% extra on your winnings',
    terms: 'More selections, bigger bonus · 21+ · Terms apply',
    cta: { label: 'Build an acca', href: '/sports' },
    image: '/images/hero-football.png',
    imageKb: 380,
  },
  {
    id: 'cash-out',
    placement: 'LPB',
    eyebrow: 'On your tickets',
    title: 'Cash Out',
    highlight: 'Secure winnings before the game ends',
    terms: 'Available on eligible tickets · Offer can change while matches play',
    cta: { label: 'My bets', href: '/my-bets' },
    image: '/images/banners/cash-out.png',
    imageKb: 300,
  },
  {
    id: 'referral',
    placement: 'LPB',
    eyebrow: 'Invite friends',
    title: 'Referral Bonus',
    highlight: 'Get a bonus when a friend joins and bets',
    terms: 'Your friend must be 21+ and new to Wandabet · Terms apply',
    cta: { label: 'See terms', href: '/promotions' },
    image: '/images/banners/referral.png',
    imageKb: 300,
  },
]

export const MAX_BANNERS = 8

export function bannersFor(placement: BannerPlacement) {
  return BANNERS.filter((b) => b.placement === placement).slice(0, MAX_BANNERS)
}
