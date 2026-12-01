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
  /**
   * Finished V2-style artwork with the headline, button and terms drawn into the
   * image. When set, the slide shows only this image at its own aspect ratio, so
   * wide artwork fills the slot without empty bands above and below.
   */
  artwork?: BannerArtwork
  /**
   * Phone version of the artwork, shown below 768px wide. V2 uploads these at
   * 480x180 (8:3) next to the 1800x362 desktop file. Without one, phones fall
   * back to the desktop artwork.
   */
  mobileArtwork?: BannerArtwork
  /**
   * One finished file per screen size, at 2x the slot size: mobile 720x240,
   * tablet 1536x460, laptop 2280x660, large 2880x800. Takes priority over
   * `artwork` and `mobileArtwork` when set.
   */
  artworkSet?: BannerArtworkSet
}

export type BannerScreen = 'mobile' | 'tablet' | 'laptop' | 'large'
export type BannerArtworkSet = Record<BannerScreen, BannerArtwork>

const ARTWORK_SIZES: Record<BannerScreen, { width: number; height: number }> = {
  mobile: { width: 720, height: 240 },
  tablet: { width: 1536, height: 460 },
  laptop: { width: 2280, height: 660 },
  large: { width: 2880, height: 800 },
}

function promoArtwork(id: string, alt: string, kb: Record<BannerScreen, number>): BannerArtworkSet {
  const screens = Object.keys(ARTWORK_SIZES) as BannerScreen[]
  return Object.fromEntries(
    screens.map((screen) => [
      screen,
      { src: `/images/banners/promo/${id}-${screen}.webp`, ...ARTWORK_SIZES[screen], kb: kb[screen], alt },
    ]),
  ) as BannerArtworkSet
}

export interface BannerArtwork {
  src: string
  width: number
  height: number
  kb: number
  alt: string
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
    artworkSet: promoArtwork(
      'welcome',
      'Wanda Double-Plus: 200% first deposit bonus. Join now. Min. deposit 500 FCFA, max. bonus 150,000 FCFA, wager 3x in 30 days, 21+, T&Cs apply.',
      { mobile: 20, tablet: 49, laptop: 74, large: 92 },
    ),
    artwork: {
      src: '/images/banners/art-0.webp',
      width: 1800,
      height: 362,
      kb: 32,
      alt: 'Wanda Double-Plus: 200% first deposit bonus. Join now. Min. deposit 500 XAF, max. bonus 150,000 XAF, wager 3x in 30 days, 21+, T&Cs apply.',
    },
    mobileArtwork: {
      src: '/images/banners/art-m-a.webp',
      width: 480,
      height: 180,
      kb: 13,
      alt: 'Wanda Double-Plus: 200% first deposit bonus. Join now. Min. deposit 500 XAF, max. bonus 150,000 XAF, wager 3x in 30 days, 21+, T&Cs apply.',
    },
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
    artworkSet: promoArtwork(
      'friday',
      'Friday Bonanza: 100% back as a free bet, up to 10,000 FCFA. See terms. Friday sports tickets from 500 FCFA, 3 or more picks each at odds 1.40 or higher, 21+, T&Cs apply.',
      { mobile: 20, tablet: 58, laptop: 90, large: 110 },
    ),
    artwork: {
      src: '/images/banners/art-2.webp',
      width: 1800,
      height: 362,
      kb: 90,
      alt: 'Wanda Friday Bonanza: 100% back as a free bet, up to 10,000 XAF. Learn more. Friday sports tickets from 500 XAF with 3 or more picks at odds 1.40 or higher.',
    },
    mobileArtwork: {
      src: '/images/banners/art-m-b.webp',
      width: 480,
      height: 180,
      kb: 33,
      alt: 'Wanda Friday Bonanza: 100% back as a free bet, up to 10,000 XAF. Learn more. Friday sports tickets from 500 XAF with 3 or more picks at odds 1.40 or higher.',
    },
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
    artworkSet: promoArtwork(
      'cash-out',
      'Cash Out: lock in your winnings before full time. My bets. On eligible tickets, the offer can change while matches play, 21+, bet responsibly.',
      { mobile: 13, tablet: 34, laptop: 52, large: 65 },
    ),
    artwork: {
      src: '/images/banners/art-1.webp',
      width: 1800,
      height: 362,
      kb: 120,
      alt: 'Cash Out: secure winnings before the game ends. 21+, gamble responsibly.',
    },
  },
]

export const MAX_BANNERS = 8

export function bannersFor(placement: BannerPlacement) {
  return BANNERS.filter((b) => b.placement === placement).slice(0, MAX_BANNERS)
}
