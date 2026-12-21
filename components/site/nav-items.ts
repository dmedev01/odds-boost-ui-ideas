import {
  CalendarDays,
  CircleHelp,
  Dices,
  Gift,
  ListChecks,
  Home,
  LayoutGrid,
  Radio,
  Rocket,
  Target,
  Ticket,
  Trophy,
  Volleyball,
  type LucideIcon,
} from 'lucide-react'
import type { DictKey } from '@/lib/i18n/dictionaries'
import { isHrefEnabled } from '@/lib/site-config'
import { HorseIcon } from './horse-icon'
import { BoltIcon } from './bolt-icon'

export interface NavItem {
  href: string
  labelKey: DictKey
  icon: LucideIcon | typeof HorseIcon | typeof BoltIcon
  match?: (pathname: string, search: string) => boolean
  /** Shows a "New" badge next to the label. Remove it once the feature has settled in. */
  isNew?: boolean
  /** Label for the narrow bottom-bar tab when the full label would be cut off. */
  shortLabelKey?: DictKey
  /** Number shown as a badge on the bottom-bar tab, read out with countLabelKey. */
  count?: number
  countLabelKey?: DictKey
  /** Opens a dropdown of these pages in the desktop nav and lists them as their own group in the phone menu. */
  children?: NavItem[]
}

const HOME: NavItem = { href: '/', labelKey: 'nav.home', icon: Home, match: (p) => p === '/' }
const SPORTS: NavItem = { href: '/sports', labelKey: 'nav.sports', icon: Volleyball, match: (p, s) => p === '/sports' && !s.includes('live=1') }
const LIVE: NavItem = { href: '/live', labelKey: 'nav.live', icon: Radio, match: (p, s) => p === '/live' || (p === '/sports' && s.includes('live=1')) }
const BOOSTS: NavItem = { href: '/boosts', labelKey: 'nav.boosts', icon: BoltIcon }
const JACKPOT: NavItem = { href: '/jackpot', labelKey: 'nav.jackpot', icon: Trophy }
const HIPPIQUE: NavItem = { href: '/hippique', labelKey: 'nav.hippique', icon: HorseIcon }
const VIRTUALS: NavItem = { href: '/virtuals', labelKey: 'nav.virtuals', icon: Rocket }
const LOTTERY_SUBPAGES = ['/lotteries/rewards', '/lotteries/calendar', '/lotteries/results', '/lotteries/tickets', '/lotteries/how-to-play']
const LOTTERY_CHILDREN: NavItem[] = [
  {
    href: '/lotteries',
    labelKey: 'nav.lottery.games',
    icon: LayoutGrid,
    match: (p) => p === '/lotteries' || (p.startsWith('/lotteries/') && !LOTTERY_SUBPAGES.some((s) => p.startsWith(s))),
  },
  { href: '/lotteries/rewards', labelKey: 'nav.lottery.rewards', icon: Trophy },
  { href: '/lotteries/calendar', labelKey: 'nav.lottery.calendar', icon: CalendarDays },
  { href: '/lotteries/results', labelKey: 'nav.lottery.results', icon: ListChecks },
  { href: '/lotteries/tickets', labelKey: 'nav.lottery.tickets', icon: Ticket },
  { href: '/lotteries/how-to-play', labelKey: 'nav.lottery.howTo', icon: CircleHelp },
]
const LOTTERIES: NavItem = { href: '/lotteries', labelKey: 'nav.lottery', icon: Dices, children: LOTTERY_CHILDREN }
const PROMOTIONS: NavItem = { href: '/promotions', labelKey: 'nav.promotions', icon: Gift }
const PREDICTION_LEAGUE: NavItem = { href: '/prediction-league', labelKey: 'nav.predictionLeague', icon: Target, isNew: true, shortLabelKey: 'nav.predictionLeagueShort' }
const MY_BETS: NavItem = { href: '/my-bets', labelKey: 'nav.myBets', icon: Ticket }
const RESULTS: NavItem = { href: '/results', labelKey: 'nav.results', icon: ListChecks }
const CALENDAR: NavItem = { href: '/calendar', labelKey: 'nav.calendar', icon: CalendarDays }
const HOW_TO: NavItem = { href: '/how-to', labelKey: 'nav.howTo', icon: CircleHelp }

const enabled = (items: NavItem[]) => items.filter((i) => isHrefEnabled(i.href))

export const PRODUCT_NAV = enabled([
  HOME,
  SPORTS,
  LIVE,
  BOOSTS,
  JACKPOT,
  HIPPIQUE,
  VIRTUALS,
  LOTTERIES,
  PROMOTIONS,
  PREDICTION_LEAGUE,
  RESULTS,
  CALENDAR,
  HOW_TO,
])

export interface NavGroup {
  labelKey: DictKey
  items: NavItem[]
}

const nonEmpty = (groups: NavGroup[]) => groups.filter((group) => group.items.length > 0)

/** The phone hamburger menu: the same items as the product nav, grouped. */
export const MENU_GROUPS = nonEmpty([
  { labelKey: 'nav.group.betting', items: enabled([HOME, SPORTS, LIVE, BOOSTS]) },
  { labelKey: 'nav.group.games', items: enabled([JACKPOT, HIPPIQUE, VIRTUALS]) },
  { labelKey: 'nav.lottery', items: isHrefEnabled(LOTTERIES.href) ? LOTTERY_CHILDREN : [] },
  { labelKey: 'nav.group.offers', items: enabled([PROMOTIONS, PREDICTION_LEAGUE]) },
  { labelKey: 'nav.group.help', items: enabled([RESULTS, CALENDAR, HOW_TO]) },
])

export interface MobileNavContext {
  /** False when the jackpot is switched off or has no open round. */
  jackpotActive: boolean
  /** Matches with at least one boosted price right now. */
  boostCount: number
}

// The bottom bar always has five tabs. The first middle slot features the
// jackpot while a round is open, otherwise the Prediction League, otherwise
// boosted matches. The second goes to the client's other products, then to
// sports destinations that always have content.
const MOBILE_MIDDLE_SLOTS = 2

export function getMobileNav({ jackpotActive, boostCount }: MobileNavContext): NavItem[] {
  const boosts: NavItem = boostCount > 0 ? { ...BOOSTS, count: boostCount, countLabelKey: 'nav.boostCount' } : BOOSTS
  const featured = [jackpotActive ? JACKPOT : null, PREDICTION_LEAGUE, boostCount > 0 ? boosts : null].find(
    (item): item is NavItem => item !== null && isHrefEnabled(item.href),
  )
  const others = enabled([VIRTUALS, HIPPIQUE, LOTTERIES, LIVE, boosts, PROMOTIONS]).filter(
    (item) => item.href !== featured?.href,
  )
  const middle = [...(featured ? [featured] : []), ...others].slice(0, MOBILE_MIDDLE_SLOTS)
  return [HOME, middle.includes(LIVE) ? SPORTS : { ...SPORTS, match: (p) => p === '/sports' }, ...middle, MY_BETS]
}

export function isActive(item: NavItem, pathname: string, search: string) {
  if (item.match) return item.match(pathname, search)
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
