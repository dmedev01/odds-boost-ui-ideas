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
  { id: 'r1', match: 'Coton Sport vs Canon', question: 'Match result', outcome: 'correct', points: 10 },
  { id: 'r2', match: 'Union Douala vs PWD', question: 'Both teams to score', outcome: 'wrong', points: 0 },
  { id: 'r3', match: 'Fovu vs Dynamo', question: 'Match cancelled', outcome: 'void', points: 0 },
]
