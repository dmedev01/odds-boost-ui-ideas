import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/site/page-header'
import { LeagueOverview } from '@/components/prediction-league/league-overview'
import { LeaguePredict } from '@/components/prediction-league/league-predict'
import { LeagueTabs, type LeagueTab } from '@/components/prediction-league/league-tabs'
import { LEAGUE_MATCHES, LEAGUE_RESULTS } from '@/lib/data/prediction-league'
import { PREDICTION_LEAGUE_ENABLED } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Prediction League',
  description: 'Predict match results for free. Correct answers earn points you can swap for free bets.',
}

export default async function PredictionLeaguePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!PREDICTION_LEAGUE_ENABLED) notFound()
  const tab: LeagueTab = (await searchParams).tab === 'predict' ? 'predict' : 'overview'

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="Free to play"
        title="Prediction League"
        description="Predict match results for free. Correct answers earn points you can swap for free bets. No stake, no odds."
      />
      <LeagueTabs current={tab} />
      {tab === 'predict' ? (
        <LeaguePredict matches={LEAGUE_MATCHES} />
      ) : (
        <LeagueOverview matches={LEAGUE_MATCHES} results={LEAGUE_RESULTS} />
      )}
    </div>
  )
}
