import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BackButton } from '@/components/site/back-button'
import { LeagueOverview } from '@/components/prediction-league/league-overview'
import { LeaguePredict } from '@/components/prediction-league/league-predict'
import { LeagueRanking } from '@/components/prediction-league/league-ranking'
import { LeagueResults } from '@/components/prediction-league/league-results'
import { LeagueSignInCard } from '@/components/prediction-league/league-sign-in'
import { LEAGUE_TABS, LeagueTabs, type LeagueTab } from '@/components/prediction-league/league-tabs'
import { getSession } from '@/lib/session'
import { LEAGUE_MATCHES, LEAGUE_RESULTS } from '@/lib/data/prediction-league'
import { PREDICTION_LEAGUE_ENABLED } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Prediction League',
  description: 'Predict match results for free. Correct answers earn points you can swap for free bets.',
}

export default async function PredictionLeaguePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!PREDICTION_LEAGUE_ENABLED) notFound()
  const requested = (await searchParams).tab
  const tab: LeagueTab = LEAGUE_TABS.find((t) => t.id === requested)?.id ?? 'overview'
  const signedIn = Boolean((await getSession())?.user)

  return (
    <div className="flex flex-col gap-4">
      <BackButton className="-mb-2" />
      <header className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-balance text-2xl font-black md:text-3xl">Prediction League</h1>
          <span className="shrink-0 rounded-full bg-success/15 px-2.5 py-1 text-xs font-extrabold text-success">
            Free to play
          </span>
        </div>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          Answer questions on real matches. Correct answers earn points you can swap for free bets. No stake, no odds.
        </p>
      </header>

      <LeagueTabs current={tab} />

      {tab === 'predict' && <LeaguePredict matches={LEAGUE_MATCHES} signedIn={signedIn} />}
      {tab === 'results' &&
        (signedIn ? (
          <LeagueResults results={LEAGUE_RESULTS} />
        ) : (
          <LeagueSignInCard
            title="Log in to see your results"
            body="After full time, each of your answers is marked here with the points it earned."
            next="/prediction-league?tab=results"
          />
        ))}
      {tab === 'ranking' && <LeagueRanking signedIn={signedIn} />}
      {tab === 'overview' && <LeagueOverview matches={LEAGUE_MATCHES} results={LEAGUE_RESULTS} signedIn={signedIn} />}
    </div>
  )
}
