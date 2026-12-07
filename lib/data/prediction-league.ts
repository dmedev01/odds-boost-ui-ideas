// Example data for the Prediction League until the league service is connected.
// Points, tiers and caps are placeholders until the business sets them.

export interface LeagueQuestion {
  id: string
  title: string
  points: number
  options: string[]
  /** The player's saved answer, if any. */
  answer?: string
}

export interface LeagueMatch {
  id: string
  home: string
  away: string
  league: string
  /** Kickoff time, when answers close. */
  kickoff: string
  closed?: boolean
  questions: LeagueQuestion[]
}

export type LeagueOutcome = 'correct' | 'wrong' | 'void' | 'waiting'

export interface LeagueResult {
  id: string
  match: string
  question: string
  answer?: string
  outcome: LeagueOutcome
  points: number
}

export const LEAGUE_SUMMARY = {
  spendable: 2340,
  pending: 60,
  tier: 'Silver',
  nextTier: 'Gold',
  toNextTier: 660,
  tierProgress: 72,
  nextClose: '19:30',
  weekRank: 142,
  rankChange: 18,
  streak: 3,
  streakTarget: 5,
  streakBonus: 20,
}

export const LEAGUE_MATCHES: LeagueMatch[] = [
  {
    id: 'm1',
    home: 'Coton Sport',
    away: 'Canon Yaoundé',
    league: 'Elite One',
    kickoff: '19:30',
    questions: [
      { id: 'm1-1x2', title: 'Match result', points: 10, options: ['1', 'X', '2'], answer: '1' },
      { id: 'm1-btts', title: 'Both teams to score', points: 15, options: ['Yes', 'No'], answer: 'Yes' },
      { id: 'm1-cs', title: 'Correct score', points: 50, options: ['1-0', '2-1', '1-1', 'Other'] },
    ],
  },
  {
    id: 'm2',
    home: 'Union Douala',
    away: 'PWD Bamenda',
    league: 'Elite One',
    kickoff: '20:00',
    questions: [
      { id: 'm2-1x2', title: 'Match result', points: 10, options: ['1', 'X', '2'] },
      { id: 'm2-btts', title: 'Both teams to score', points: 15, options: ['Yes', 'No'] },
      { id: 'm2-goals', title: 'Over 2.5 goals', points: 15, options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'm3',
    home: 'Liverpool',
    away: 'Man City',
    league: 'Premier League',
    kickoff: '21:00',
    questions: [
      { id: 'm3-1x2', title: 'Match result', points: 10, options: ['1', 'X', '2'] },
      { id: 'm3-btts', title: 'Both teams to score', points: 15, options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'm4',
    home: 'Arsenal',
    away: 'Chelsea',
    league: 'Premier League',
    kickoff: '17:30',
    closed: true,
    questions: [{ id: 'm4-1x2', title: 'Match result', points: 10, options: ['1', 'X', '2'], answer: '1' }],
  },
]

export const LEAGUE_RESULTS: LeagueResult[] = [
  { id: 'r1', match: 'Chelsea vs Liverpool', question: 'First goalscorer', answer: 'Welbeck', outcome: 'correct', points: 75 },
  { id: 'r2', match: 'Chelsea vs Liverpool', question: 'Both teams to score', answer: 'Yes', outcome: 'correct', points: 15 },
  { id: 'r3', match: 'Chelsea vs Liverpool', question: 'Correct score', answer: '1-2', outcome: 'wrong', points: 0 },
  { id: 'r4', match: 'Chelsea vs Liverpool', question: 'Match result', answer: 'Liverpool', outcome: 'wrong', points: 0 },
  { id: 'r5', match: 'Wolfsburg vs Magdeburg', question: 'Match result', answer: 'Draw', outcome: 'correct', points: 10 },
  { id: 'r6', match: 'Wolfsburg vs Magdeburg', question: 'Over 2.5 goals', answer: 'Yes', outcome: 'wrong', points: 0 },
  { id: 'r7', match: 'Wolfsburg vs Magdeburg', question: 'Both teams to score', answer: 'No', outcome: 'waiting', points: 0 },
  { id: 'r8', match: 'Fovu vs Dynamo', question: 'Match result', answer: '1', outcome: 'void', points: 0 },
]

export interface LeagueReward {
  id: string
  title: string
  cost: number
}

export const LEAGUE_REWARDS = {
  swapsLeftToday: 3,
  items: [
    { id: 'fb500', title: '500 FCFA free bet', cost: 1000 },
    { id: 'fb1000', title: '1 000 FCFA free bet', cost: 1800 },
    { id: 'fb2500', title: '2 500 FCFA free bet', cost: 4000 },
  ] satisfies LeagueReward[],
}

export type LeaguePeriod = 'day' | 'week' | 'month' | 'season'

export interface LeagueRankRow {
  rank: number
  name: string
  points: number
  correct: number
  you?: boolean
}

const TOP: Omit<LeagueRankRow, 'rank'>[] = [
  { name: 'Brice T.', points: 4210, correct: 61 },
  { name: 'Aïcha M.', points: 3980, correct: 58 },
  { name: 'Junior N.', points: 3755, correct: 55 },
  { name: 'Paul E.', points: 3320, correct: 49 },
  { name: 'Grace K.', points: 3105, correct: 47 },
]

const ranked = (rows: Omit<LeagueRankRow, 'rank'>[], scale: number): LeagueRankRow[] =>
  rows.map((r, i) => ({ ...r, rank: i + 1, points: Math.round(r.points * scale), correct: Math.round(r.correct * scale) }))

export const LEAGUE_RANKING: Record<LeaguePeriod, { resets: string; rows: LeagueRankRow[]; you: LeagueRankRow | null }> = {
  day: { resets: 'Resets tonight 00:00', rows: [], you: null },
  week: {
    resets: 'Resets Mon 00:00',
    rows: ranked(TOP, 0.25),
    you: { rank: 142, name: 'You', points: 310, correct: 9, you: true },
  },
  month: {
    resets: 'Resets 1 Jan',
    rows: ranked(TOP, 0.6),
    you: { rank: 388, name: 'You', points: 1120, correct: 31, you: true },
  },
  season: {
    resets: 'Season ends 31 May',
    rows: ranked(TOP, 1),
    you: { rank: 1204, name: 'You', points: 2340, correct: 64, you: true },
  },
}

export const LEAGUE_TIERS = [
  { name: 'Bronze', from: 0 },
  { name: 'Silver', from: 1000 },
  { name: 'Gold', from: 3000 },
  { name: 'Platinum', from: 6000 },
]

export const LEAGUE_DIVISION = {
  seasonPoints: 2340,
  predictions: 96,
  correct: 41,
  bestCompetition: { name: 'Premier League', points: 890 },
}
