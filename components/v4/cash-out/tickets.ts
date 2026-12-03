export type TicketSelection = { event: string; pick: string; odds: number; status: 'won' | 'live' | 'pending' }

export type CashOutTicket = {
  id: string
  label: string
  type: string
  stake: number
  potential: number
  offer: number
  available: boolean
  changeReason: string
  pauseReason: string
  selections: TicketSelection[]
}

export const TICKETS: CashOutTicket[] = [
  {
    id: '48213',
    label: 'Ticket #48213',
    type: 'Multiple · 3 selections',
    stake: 1000,
    potential: 6180,
    offer: 3940,
    available: true,
    changeReason: 'odds moved on Panama vs Egypt.',
    pauseReason: 'Panama vs Egypt is suspended for a moment, for example after a goal or a penalty.',
    selections: [
      { event: 'Coton Sport vs Canon Yaoundé', pick: 'Over 2.5', odds: 1.85, status: 'won' },
      { event: 'Man United vs Arsenal', pick: 'Arsenal', odds: 2.35, status: 'won' },
      { event: 'Panama vs Egypt', pick: 'Draw', odds: 1.42, status: 'live' },
    ],
  },
  {
    id: '48214',
    label: 'Ticket #48214',
    type: 'Single',
    stake: 500,
    potential: 975,
    offer: 0,
    available: false,
    changeReason: '',
    pauseReason: 'Lakers vs Celtics is suspended for a moment.',
    selections: [{ event: 'Lakers vs Celtics', pick: 'Celtics', odds: 1.95, status: 'pending' }],
  },
]
