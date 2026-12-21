import 'server-only'
import {
  type LotteryAvailability,
  type LotteryCategory,
  type LotteryGame,
  type LotteryStake,
} from './games'

// Lottery is a separate product: WandaBET runs the games, draws and tickets,
// and this site only talks to it from the server (never from the browser).
// Set LOTTERY_API_URL (…/lottery/player/v1) and LOTTERY_API_TOKEN to use the
// real catalogue; without them the site shows the published game list below.

const game = (
  code: string,
  name: string,
  category: LotteryCategory,
  stake: LotteryStake,
  scheduleSummary: string,
  prizeSummary: string,
  description: string,
  eligibilitySummary = '21+ with a verified account.',
): LotteryGame => ({
  code,
  name,
  category,
  stake,
  scheduleSummary,
  prizeSummary,
  description,
  eligibilitySummary,
  image: `/images/lotteries/${code.toLowerCase()}.webp`,
  imageAlt: '',
  availability: 'OPEN',
  directEntryAllowed: stake !== null,
})

const one = (xaf: number): LotteryStake => ({ valuesXaf: [xaf] })

const PUBLISHED_GAMES: LotteryGame[] = [
  game('JP25', 'Tontine des Millions', 'NUMBERS', one(500), 'Sunday · 20:30', 'Jackpot up to 25 000 000 FCFA', 'Choose 6 numbers from 1 to 45. Match them all to win the jackpot, with fixed prizes for fewer matches.'),
  game('AC', 'Appel du Chef', 'SCHEDULED', one(300), 'Daily · 12:30', '150 000 FCFA', 'One daily draw. If not enough tickets are sold the draw moves to the next day.'),
  game('CF', 'Crédit Flash 10x', 'SCHEDULED', one(100), 'Every hour', '100 airtime prizes of 1 000 FCFA', 'An hourly draw for mobile airtime.'),
  game('BC25', 'Bonbon Cash', 'SCHEDULED', one(25), 'Every 15 minutes', '5 000 FCFA', 'A quick draw every 15 minutes.'),
  game('FL', 'Flash du Vendredi', 'SCHEDULED', one(200), 'Friday · 20:00', '50 prizes of 20 000 FCFA', 'Fifty winners every Friday night.'),
  game('EK', 'Écho du Kwatt', 'SCHEDULED', one(500), 'Saturday · 20:00', '10 prizes of 50 000 FCFA', 'A neighbourhood draw.', 'Only for players with a verified address in an eligible neighbourhood.'),
  game('MK', 'Moto du Kwatt', 'SCHEDULED', one(300), 'Wednesday · 18:00', 'A motorbike', 'Win a motorbike. The draw only runs when enough tickets are sold.'),
  game('RM-RAVIT', 'Ravitaillement du Mboa', 'SCHEDULED', one(150), 'Tuesday & Thursday · 16:00', '30 vouchers of 30 000 FCFA', 'Shopping vouchers twice a week.'),
  game('PA', 'Ticket Argent Public', 'SCHEDULED', one(500), 'Last Sunday of the month · 20:00', '100 000 FCFA', 'A monthly draw open to everyone.'),
  game('PO', 'Ticket Or Public', 'SCHEDULED', one(1000), 'Last Sunday of the month · 20:00', '250 000 FCFA', 'A monthly draw open to everyone.'),
  game('FX', 'Argent Fonctionnaire', 'SCHEDULED', one(500), 'Last Sunday of the month · 20:00', 'Up to 200 000 FCFA', 'A monthly draw for civil servants. The prize is based on the winner’s salary.', 'Only for verified civil servants.'),
  game('FS', 'Or Fonctionnaire', 'SCHEDULED', one(1000), 'Last Sunday of the month · 20:00', 'Up to 500 000 FCFA a month for 12 months', 'A monthly draw for civil servants, paid as 12 monthly payments.', 'Only for verified civil servants.'),
  game('RT', 'Spécial Retraités', 'SCHEDULED', one(500), 'Last Sunday of the month · 20:00', 'Up to 150 000 FCFA', 'A monthly draw for retirees. The prize is based on the winner’s pension.', 'Only for verified retirees.'),
  game('TB-M', 'Tombola Seconde Chance', 'SCHEDULED', one(500), 'Last Saturday of the month · 18:00', 'Monthly raffle prizes', 'Buy a ticket, or get a free entry from eligible losing tickets.'),
  game('KJ', 'Koki-Jackpot', 'CLOSED_POOL', one(200), 'Saturday · 14:00', '50 000 FCFA', 'Only 400 tickets per round.'),
  game('KM', 'Koki Minute', 'CLOSED_POOL', { valuesXaf: [100, 200] }, 'Instant', 'Instant prizes', 'Reveal your ticket straight away. Each round has a fixed number of tickets.'),
  game('RM', 'Roue de Mvog-Betsi', 'WHEEL', one(200), 'Instant', 'Wheel prizes', 'Spin the wheel. Bigger prizes have smaller slices.'),
  game('PM', 'Penalty du Mboa', 'PENALTY', one(500), 'Instant', 'Prize grows with every goal', 'Take penalties. Stop and collect, or shoot again for more.'),
  game('BC', 'Mbanga Crash', 'CRASH', { minXaf: 100, maxXaf: 10_000, stepXaf: 100 }, 'Live rounds', 'Cash out before it crashes', 'The multiplier climbs until it crashes. Cash out in time to win.'),
  game('BP', 'Mbanga Pocket', 'CRASH', one(50), 'Live rounds', 'Up to 5 000 FCFA', 'A small-stake crash game.'),
  game('IM-MAIS', 'Un Toit au Mboa', 'PROPERTY', one(10_000), '28th of every other month · 20:00', 'A villa', 'Win a villa with a verified title deed.'),
  game('IM-TERR', 'Lopin du Kwatt', 'PROPERTY', one(5000), '14th & 28th · 20:00', 'A plot of land, or cash instead', 'Win a plot of land, or take the cash alternative.'),
  game('IM-SUB4', 'Subvention Logement T4', 'PROPERTY', one(2500), '14th & 28th · 20:00', 'A housing grant', 'Win a grant towards a four-room home.', 'Winners must meet the housing grant conditions.'),
  game('ML', 'Jackpots Mystères', 'REWARD', null, 'When a pool is won', 'Silver, Gold and Diamond pools', 'Every eligible lottery ticket adds to three mystery jackpots. No ticket to buy.'),
  game('PB', 'Points Brique', 'LOYALTY', null, 'After eligible tickets', 'Loyalty points', 'Earn points on eligible Ticket Argent Public and Ticket Or Public tickets. No ticket to buy.'),
]

interface ApiGame {
  code: string
  name: string
  category: LotteryCategory
  description: string
  eligibilitySummary: string
  prizeSummary: string
  scheduleSummary: string
  artwork?: { url: string; alt: string }
  stake: LotteryStake
  availability: LotteryAvailability
  directEntryAllowed: boolean
}

export type CatalogueResult = { ok: true; games: LotteryGame[] } | { ok: false }

export async function getLotteryGames(language: 'en' | 'fr' = 'en'): Promise<CatalogueResult> {
  const base = process.env.LOTTERY_API_URL
  const token = process.env.LOTTERY_API_TOKEN
  if (!base || !token) return { ok: true, games: PUBLISHED_GAMES }

  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/games?language=${language}&limit=100`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      next: { revalidate: 300 },
    })
    if (!res.ok) return { ok: false }
    const body = (await res.json()) as { items: ApiGame[] }
    const games = body.items
      .filter((g) => g.availability !== 'DISABLED' && g.availability !== 'REVIEW_REQUIRED')
      .map<LotteryGame>((g) => ({
        code: g.code,
        name: g.name,
        category: g.category,
        description: g.description,
        prizeSummary: g.prizeSummary,
        scheduleSummary: g.scheduleSummary,
        eligibilitySummary: g.eligibilitySummary,
        image: g.artwork?.url ?? `/images/lotteries/${g.code.toLowerCase()}.webp`,
        imageAlt: g.artwork?.alt ?? '',
        stake: g.stake,
        availability: g.availability,
        directEntryAllowed: g.directEntryAllowed,
      }))
    return { ok: true, games }
  } catch {
    return { ok: false }
  }
}

export async function getLotteryGame(code: string) {
  const result = await getLotteryGames()
  return result.ok ? (result.games.find((g) => g.code === code) ?? null) : null
}
