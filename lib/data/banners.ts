import type { BannerPhoto } from '@/components/home/banner-frame'
import type { Locale } from '@/lib/i18n/dictionaries'

// Sample banners shaped like V2's `/v2/sport/sliders?channel_id=<placement>` feed.
// Marketing supplies one photo per promo, without text. The headline, terms and
// button are real text per language, so they follow the player's theme and
// language and stay readable for screen readers.
export type BannerPlacement = 'LPB' | 'RPB' | 'REGISTRATION' | 'JACKPOT_LPB' | 'JACKPOT_RPB' | 'ACC_LPB' | 'RESULTS'

export interface BannerCopy {
  /** Promo name, shown small above the headline. */
  title: string
  /** Number or word that leads the headline in large type, such as "200%". */
  big: string
  /** Rest of the headline after `big`. */
  sub: string
  cta: string
  /** Full key terms, shown from tablet width. */
  terms: string
  /** One-line key terms for phones. Starts with 21+. */
  short: string
}

interface BannerBase {
  id: string
  placement: BannerPlacement
  href: string
  photo: BannerPhoto
}

export type Banner = BannerBase &
  (
    | { copy: Record<Locale, BannerCopy>; alt?: never }
    // Picture-only banner: marketing sent no text, so the photo shows as is.
    // `alt` says what the picture shows, including any words drawn into it.
    | { copy?: never; alt: Record<Locale, string> }
  )

export interface LocalizedBanner extends BannerBase {
  /** Slide name: the promo title, or the picture's description. */
  label: string
  /** Text sent with the banner; undefined for a picture-only banner. */
  copy?: BannerCopy
}

const NBSP = '\u00a0'
const fcfa = (amount: string) => `${amount.replace(' ', NBSP)}${NBSP}FCFA`

const photo = (id: string, kb: number): BannerPhoto => ({
  mobile: `/images/banners/photo/${id}-m.webp`,
  desktop: `/images/banners/photo/${id}.webp`,
  kb,
})

export const BOOST_PHOTO = photo('boost', 17)

export const BANNERS: Banner[] = [
  {
    id: 'welcome',
    placement: 'LPB',
    href: '/sign-up',
    photo: photo('welcome', 11),
    copy: {
      en: {
        title: 'Wanda Double-Plus',
        big: '200%',
        sub: 'first deposit bonus',
        cta: 'Join now',
        terms: `New customers · Min. deposit ${fcfa('500')} · Max. bonus ${fcfa('150 000')} · Wager 3x in 30 days · T&Cs apply`,
        short: `21+ · Max. bonus ${fcfa('150 000')} · T&Cs apply`,
      },
      fr: {
        title: 'Wanda Double-Plus',
        big: '200%',
        sub: 'sur votre premier dépôt',
        cta: "S'inscrire",
        terms: `Nouveaux clients · Dépôt min. ${fcfa('500')} · Bonus max. ${fcfa('150 000')} · Mise 3x en 30 jours · Conditions applicables`,
        short: `21+ · Bonus max. ${fcfa('150 000')} · Conditions applicables`,
      },
    },
  },
  {
    id: 'prediction-league',
    placement: 'LPB',
    href: '/prediction-league',
    photo: photo('prediction-league', 8),
    copy: {
      en: {
        title: 'Prediction League',
        big: 'Free',
        sub: 'to play: predict matches, win free bets',
        cta: 'Play now',
        terms: '21+ · Free to play, no stake · Points swap for free bets, not cash · T&Cs apply',
        short: '21+ · Free to play · Points swap for free bets',
      },
      fr: {
        title: 'Ligue des pronostics',
        big: 'Gratuit',
        sub: ': pronostiquez les matchs, gagnez des paris gratuits',
        cta: 'Jouer',
        terms: '21+ · Gratuit, sans mise · Points échangeables contre des paris gratuits, pas en argent · Conditions applicables',
        short: '21+ · Gratuit · Points échangeables contre des paris gratuits',
      },
    },
  },
  {
    id: 'mega-jackpot',
    placement: 'LPB',
    href: '/jackpot',
    photo: photo('jackpot', 31),
    alt: {
      en: 'Mega Jackpot: a gold trophy under the stadium lights',
      fr: `Mega Jackpot${NBSP}: un trophée doré sous les projecteurs du stade`,
    },
  },
  {
    id: 'friday',
    placement: 'LPB',
    href: '/promotions',
    photo: photo('friday', 14),
    copy: {
      en: {
        title: 'Friday Bonanza',
        big: '100%',
        sub: `back as a free bet, up to ${fcfa('10 000')}`,
        cta: 'See terms',
        terms: `Friday sports tickets from ${fcfa('500')} · 3+ picks, each at odds 1.40+ · T&Cs apply`,
        short: '21+ · 3+ picks at odds 1.40+ · T&Cs apply',
      },
      fr: {
        title: 'Bonanza du vendredi',
        big: '100%',
        sub: `remboursés en pari gratuit, jusqu’à ${fcfa('10 000')}`,
        cta: 'Voir les conditions',
        terms: `Tickets sport du vendredi dès ${fcfa('500')} · 3 sélections ou plus, chacune à une cote de 1.40+ · Conditions applicables`,
        short: '21+ · 3+ sélections à 1.40+ · Conditions applicables',
      },
    },
  },
  {
    id: 'cash-out',
    placement: 'LPB',
    href: '/my-bets',
    photo: photo('cash-out', 6),
    copy: {
      en: {
        title: 'Cash Out',
        big: 'Lock in',
        sub: 'your winnings before full time',
        cta: 'My bets',
        terms: 'On eligible tickets · The offer can change while matches play · Bet responsibly',
        short: '21+ · Eligible tickets · Bet responsibly',
      },
      fr: {
        title: 'Cash Out',
        big: 'Sécurisez',
        sub: 'vos gains avant la fin du match',
        cta: 'Mes paris',
        terms: 'Sur les tickets éligibles · L’offre peut changer pendant les matchs · Jouez de façon responsable',
        short: '21+ · Tickets éligibles · Jouez responsable',
      },
    },
  },
]

export const MAX_BANNERS = 8

export function bannersFor(placement: BannerPlacement, locale: Locale): LocalizedBanner[] {
  return BANNERS.filter((b) => b.placement === placement)
    .slice(0, MAX_BANNERS)
    .map(({ copy, alt, ...banner }) => {
      const text = copy?.[locale]
      return { ...banner, copy: text, label: text?.title ?? alt?.[locale] ?? '' }
    })
}
