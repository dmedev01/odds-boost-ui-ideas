// House rule: every page gets at most ONE promo slot, and it must relate to
// the product on that page. The home page has one banner carousel fed from the
// LPB placement in lib/data/banners.ts. Nothing else.
export type PromoPlacement = 'sports' | 'jackpot' | 'hippique' | 'lotteries' | 'virtuals' | 'boosts'

export interface PromoSlotContent {
  eyebrow: string
  title: string
  body: string
  cta: { label: string; href: string }
  image?: string
  imageKb?: number
}

export const PROMO_SLOTS: Record<PromoPlacement, PromoSlotContent> = {
  sports: {
    eyebrow: 'Boost Ladder',
    title: 'Up to +27% on your accumulator',
    body: '3 picks get +3%, and each extra pick adds 2%, up to +27% at 15 picks. Each pick needs odds of 1.20 or more.',
    cta: { label: 'See all boosts', href: '/boosts' },
    image: '/images/hero-football.png',
    imageKb: 380,
  },
  boosts: {
    eyebrow: 'New players',
    title: '100% Welcome Bonus up to 50 000 FCFA',
    body: 'Double your first MTN MoMo or Orange Money deposit.',
    cta: { label: 'Claim bonus', href: '/promotions' },
  },
  jackpot: {
    eyebrow: 'Weekly',
    title: 'Consolation prizes from 12 correct',
    body: 'You do not need all 15 to win. 12, 13 and 14 correct share their own prize pools.',
    cta: { label: 'Prize rules', href: '/promotions' },
    image: '/images/jackpot-promo.png',
    imageKb: 320,
  },
  hippique: {
    eyebrow: 'Quinté+',
    title: 'Non-runner? Your stake comes back',
    body: 'If a horse in your Quinté+ does not start, we refund your full stake.',
    cta: { label: 'How it works', href: '/promotions' },
  },
  lotteries: {
    eyebrow: 'Every draw',
    title: 'Multiplier tickets up to x50',
    body: 'Raise the multiplier on any draw ticket to multiply the prize by the same amount.',
    cta: { label: 'All offers', href: '/promotions' },
    image: '/images/lottery-promo.png',
    imageKb: 300,
  },
  virtuals: {
    eyebrow: 'Mondays',
    title: '10% cashback on virtuals',
    body: 'Every Monday, get 10% of your net virtual losses back, up to 100 000 FCFA.',
    cta: { label: 'Terms', href: '/promotions' },
  },
}
