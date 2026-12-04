import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EventHeader, LeagueStrip } from '@/components/event/event-header'
import { MarketBoard } from '@/components/event/market-board'
import { Notice, PrimaryButton, StateSwitcher, pickState } from '@/components/v4/ui-states'
import { LiveTracker } from '@/components/live/live-tracker'
import { getMarkets } from '@/lib/data/markets'
import { phaseLabel, scoreStyle } from '@/lib/data/score-style'
import { MATCHES, getMatch, matchContext, type Match } from '@/lib/data/sports'
import { getLocale, getT } from '@/lib/i18n/server'
import { cn } from '@/lib/utils'

const PREMATCH_STATES = [
  { id: 'markets', label: 'All markets', uc: 'SPT-004' },
  { id: 'kickoff', label: 'Kick-off handover', uc: 'RT-008' },
  { id: 'restricted', label: 'Event restricted', uc: 'BSL-019' },
] as const

const LIVE_STATES = [
  { id: 'tracker', label: 'Live markets', uc: 'SPT-007' },
  { id: 'bet-stop', label: 'Bet stop', uc: 'RT-002' },
  { id: 'feed-silent', label: 'Feed silent', uc: 'RT-013' },
  { id: 'ended', label: 'Match ended', uc: 'RT-004' },
] as const

const SUSPENDED_STATES = new Set(['bet-stop', 'feed-silent', 'ended', 'kickoff'])

// `/event/live` and `/event/prematch` are stable demo links used by the V4 use-case index.
function resolve(id: string): Match | undefined {
  if (id === 'live') return MATCHES.find((m) => m.live && m.sport === 'football') ?? MATCHES.find((m) => m.live)
  if (id === 'prematch') return MATCHES.find((m) => !m.live && m.sport === 'football' && m.ou)
  return getMatch(id)
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const match = resolve(id)
  if (!match) return { title: 'Match not found' }
  return {
    title: `${match.home} vs ${match.away} odds`,
    description: `All markets for ${match.home} vs ${match.away} (${match.league}): result, over/under, handicap, correct score and more.`,
  }
}

export default async function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ state?: string }>
}) {
  const [{ id }, { state: requested }] = await Promise.all([params, searchParams])
  const match = resolve(id)
  if (!match) notFound()

  const [locale, { t }] = await Promise.all([getLocale(), getT()])
  const markets = getMarkets(match, locale)
  const sameLeague = MATCHES.filter((m) => m.league === match.league && m.id !== match.id).slice(0, 10)
  const otherLive = match.live ? MATCHES.filter((m) => m.live && m.id !== match.id).slice(0, 10) : []

  const states: readonly { id: string; label: string; uc: string }[] = match.live ? LIVE_STATES : PREMATCH_STATES
  const state = pickState(states, requested).id
  const isReview = requested !== undefined || id === 'live' || id === 'prematch'
  const suspended = SUSPENDED_STATES.has(state)

  return (
    <div className="flex flex-col gap-4">
      {isReview && <StateSwitcher states={states} current={state} basePath={`/event/${id}`} />}
      {otherLive.length > 0 && <LeagueStrip title={t('live.others')} matches={otherLive} />}
      <EventHeader
        match={match}
        marketCount={t('event.markets', { n: markets.length })}
        context={matchContext(match)}
        phase={phaseLabel(match, locale)}
        labels={{
          back: t('event.back', { league: match.league }),
          live: t('event.live'),
          scoreboard: {
            caption: t('score.caption'),
            team: t('score.team'),
            sets: t('score.sets'),
            total: t('score.total'),
            point: t('score.point'),
            serving: t('score.serving'),
          },
        }}
      />
      {match.live && state !== 'ended' && (
        <LiveTracker
          matchId={match.id}
          home={match.home}
          away={match.away}
          style={scoreStyle(match)}
          serving={match.live.serving}
          labels={{
            title: t('tracker.title'),
            show: t('tracker.show'),
            hide: t('tracker.hide'),
            danger: t('tracker.danger'),
            attack: t('tracker.attack'),
            safe: t('tracker.safe'),
            serving: t('tracker.serving'),
            possession: t('tracker.possession'),
            dangerous: t('tracker.dangerous'),
            shots: t('tracker.shots'),
            corners: t('tracker.corners'),
            fouls: t('tracker.fouls'),
            aces: t('tracker.aces'),
            errors: t('tracker.errors'),
            points: t('tracker.points'),
          }}
        />
      )}

      {state === 'bet-stop' && (
        <Notice tone="warning" title="Markets suspended">
          Possible goal under review. Betting reopens in a few seconds.
        </Notice>
      )}
      {state === 'feed-silent' && (
        <Notice tone="warning" title="Live data delayed">
          We have not received updates for over 60 seconds, so betting is paused to protect you.
        </Notice>
      )}
      {state === 'ended' && (
        <Notice tone="info" title="This match has ended" action={<PrimaryButton variant="secondary" href="/results">See results</PrimaryButton>}>
          Selections from it were removed from your slip. Open bets settle within minutes.
        </Notice>
      )}
      {state === 'kickoff' && (
        <Notice tone="info" title="This match is starting" action={<PrimaryButton variant="secondary" href="/event/live">Go to live</PrimaryButton>}>
          Prematch markets have closed. Live markets open shortly.
        </Notice>
      )}
      {state === 'restricted' && (
        <Notice tone="warning" title="Limited betting on this event">
          This event can only be combined with up to 3 other selections and maximum stake is 50,000 FCFA.
        </Notice>
      )}

      <div inert={suspended || undefined} aria-disabled={suspended || undefined} className={cn(suspended && 'opacity-40')}>
        <MarketBoard
          event={`${match.home} vs ${match.away}`}
          home={match.home}
          away={match.away}
          markets={markets}
          live={Boolean(match.live)}
        />
      </div>
      <LeagueStrip title={t('event.more', { league: match.league })} matches={sameLeague} />
    </div>
  )
}
