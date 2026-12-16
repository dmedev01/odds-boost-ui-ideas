import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { EventHeader } from '@/components/event/event-header'
import type { ScoreboardLabels } from '@/components/live/live-score'
import { OddsMovementDemo } from '@/components/review/odds-movement-demo'
import { MatchRow } from '@/components/sports/match-row'
import { MatchBadges, TeamBadge } from '@/components/sports/team-badge'
import { MATCHES, type Match } from '@/lib/data/sports'

export const metadata: Metadata = { title: 'Review: event display fixes' }

const base = MATCHES.find((m) => !m.live && m.sport === 'football') ?? MATCHES[0]
const today = new Date()
today.setHours(16, 0, 0, 0)

function demo(id: string, overrides: Partial<Match>): Match {
  return { ...base, live: undefined, id: `${base.id}`, flags: [undefined, undefined], ...overrides, startsAt: overrides.startsAt ?? today.getTime() }
}

const HEADER_MATCH = demo('gala', {
  home: 'Galatasaray SK',
  away: 'Feyenoord Rotterdam',
  league: 'UEFA Champions League',
  country: 'International Clubs',
  kickoff: 'Tue 19 Jan 18:45',
  markets: 145,
})

const ROWS: Match[] = [
  demo('gouna', { home: 'El Gouna FC', away: 'Abo Qair Semads', league: 'Premier League', country: 'Egypt', kickoff: 'Today 16:00' }),
  demo('degla', { home: 'Wadi Degla SC', away: 'Ceramica Cleopatra', league: 'Premier League', country: 'Egypt', kickoff: 'Today 19:00' }),
  demo('long', {
    home: 'Borussia Mönchengladbach Amateure',
    away: 'Sportgemeinschaft Dynamo Dresden',
    league: 'Regionalliga',
    country: 'Germany',
    kickoff: 'Sat 14 Dec 15:30',
  }),
  demo('soon', { home: 'Cameroon', away: 'Egypt', league: 'Africa Cup of Nations', country: 'International', kickoff: '21:00' }),
]

const BADGES: { team: string; crest?: string; note: string }[] = [
  { team: 'Sample Club', crest: '/placeholder-logo.svg', note: 'Club with a crest from the feed' },
  { team: 'Sample Club', crest: '/missing-crest.png', note: 'Crest URL broken: falls back' },
  { team: 'Galatasaray SK', note: 'Club, no crest: kit colours' },
  { team: 'Deportivo Morón', note: 'Club, nothing known: neutral mark' },
  { team: 'Cameroon', note: 'National team: kit colours' },
  { team: 'Denmark', note: 'National team, no kit: flag' },
]

const PAIRS: { teams: [{ team: string; crest?: string }, { team: string; crest?: string }]; note: string }[] = [
  { teams: [{ team: 'Sample Club', crest: '/placeholder-logo.svg' }, { team: 'Other Club', crest: '/placeholder-logo.svg' }], note: 'Both have crests: crests' },
  { teams: [{ team: 'Galatasaray SK', crest: '/placeholder-logo.svg' }, { team: 'Feyenoord Rotterdam' }], note: 'Only one crest, both have kits: kits for both' },
  { teams: [{ team: 'Galatasaray SK', crest: '/placeholder-logo.svg' }, { team: 'Feyenoord Rotterdam', crest: '/missing-crest.png' }], note: 'One crest fails to load: both switch to kits' },
  { teams: [{ team: 'Cameroon' }, { team: 'Denmark' }], note: 'National teams, only one kit, both have flags: flags for both' },
  { teams: [{ team: 'Galatasaray SK' }, { team: 'Deportivo Morón' }], note: 'One club with nothing known: neutral mark for both' },
]

const SCOREBOARD = {} as ScoreboardLabels

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-balance text-lg font-extrabold">{title}</h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{note}</p>
      </div>
      {children}
    </section>
  )
}

export default function EventDisplayReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-3 py-4 md:px-4 md:py-6">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Design review</p>
        <h1 className="text-balance text-2xl font-extrabold">Event display fixes</h1>
      </header>

      <Section
        title="1. Team identity, not country flags"
        note="Clubs never show a country flag. Order: crest from the feed, then kit colours, then a neutral mark. National teams may fall back to their flag. The mark is decorative; the team name is always written next to it."
      >
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {BADGES.map((b) => (
            <li key={b.note} className="flex items-center gap-3 rounded-xl bg-surface p-3">
              <TeamBadge team={b.team} crest={b.crest} size="lg" />
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-bold">{b.team}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{b.note}</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-extrabold">Both teams in a match show the same kind of mark</h3>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            The first of crest, kit, flag, neutral that both teams have is used for both. If one crest fails to load, both drop to the next level together.
          </p>
          <ul className="flex flex-col gap-2">
            {PAIRS.map((p) => (
              <li key={p.note} className="flex flex-col gap-2 rounded-xl bg-surface p-3">
                <MatchBadges teams={p.teams}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2">
                      <TeamBadge team={p.teams[0].team} crest={p.teams[0].crest} size="lg" />
                      <span className="text-pretty text-sm font-bold">{p.teams[0].team}</span>
                    </span>
                    <span className="flex min-w-0 items-center gap-2 text-right">
                      <span className="text-pretty text-sm font-bold">{p.teams[1].team}</span>
                      <TeamBadge team={p.teams[1].team} crest={p.teams[1].crest} size="lg" />
                    </span>
                  </div>
                </MatchBadges>
                <span className="text-xs leading-relaxed text-muted-foreground">{p.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <EventHeader
          match={HEADER_MATCH}
          marketCount="145 markets"
          context="Soccer / International Clubs / UEFA Champions League"
          phase=""
          labels={{ back: 'Back to UEFA Champions League', live: 'Live', scoreboard: SCOREBOARD }}
        />
      </Section>

      <Section
        title="2. Event rows: time column fits its content"
        note="Day and time each sit on one line, so the column is only as wide as its longest line. Same gap between time, teams and the more-markets link. Long team names wrap instead of being cut."
      >
        <div className="flex flex-col overflow-hidden rounded-xl bg-surface">
          {ROWS.map((m, i) => (
            <MatchRow key={i} match={{ ...m, id: `${m.id}-${i}` }} />
          ))}
        </div>
      </Section>

      <Section
        title="3. Odds movement fills the whole button"
        note="The tint now covers the full button, not just the number. Prices below move every few seconds. Tap one: selected buttons keep their fill and show the change as a coloured ring. With reduced motion, the tint holds and disappears without fading."
      >
        <OddsMovementDemo matchId={`${base.id}-demo`} />
      </Section>
    </main>
  )
}
