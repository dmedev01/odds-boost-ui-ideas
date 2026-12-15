import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { OddsButton } from '@/components/betslip/odds-button'
import { LiveScoreLines } from '@/components/live/live-score'
import { MomentumBar } from '@/components/live/momentum-bar'
import { SportIcon } from '@/components/sports/sport-icon'
import { phaseLabel, scoreStyle } from '@/lib/data/score-style'
import { selectionKey } from '@/lib/data/selections'
import { boostFor, matchContext, type Match } from '@/lib/data/sports'
import { getLocale } from '@/lib/i18n/server'

function MatchContext({ match }: { match: Match }) {
  const text = matchContext(match)
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground">
      <SportIcon sportId={match.sport} size={14} className="shrink-0" />
      <span className="truncate" title={text}>
        {text}
      </span>
    </span>
  )
}

/** Day over time, each on one line, so the column is only as wide as its longest line. */
function Kickoff({ match }: { match: Match }) {
  const split = match.kickoff.lastIndexOf(' ')
  const day = split > 0 ? match.kickoff.slice(0, split) : ''
  const time = match.kickoff.slice(split + 1)
  return (
    <time
      dateTime={new Date(match.startsAt).toISOString()}
      className="flex flex-col whitespace-nowrap text-xs font-bold leading-tight text-muted-foreground"
    >
      {day && <span>{day}</span>}
      <span>{time}</span>
    </time>
  )
}

function MarketsLink({ match }: { match: Match }) {
  return (
    <Link
      href={`/event/${match.id}`}
      aria-label={`All ${match.markets} markets for ${match.home} vs ${match.away}`}
      className="-mx-1.5 flex min-h-9 shrink-0 items-center gap-0.5 rounded-md px-1.5 text-xs font-bold text-muted-foreground hover:bg-surface-2 hover:text-foreground"
    >
      +{match.markets}
      <ChevronRight className="size-3.5" aria-hidden="true" />
    </Link>
  )
}

function OddsCells({ match }: { match: Match }) {
  const picks = (['1', 'X', '2'] as const).filter((p) => match.odds[p] !== undefined)
  const event = `${match.home} vs ${match.away}`
  return (
    <div className="flex gap-1.5 md:w-[440px] md:min-w-0 md:shrink">
      {picks.map((p) => {
        const boost = boostFor(match.id, p)
        const pickName = p === '1' ? match.home : p === '2' ? match.away : 'Draw'
        return boost ? (
          <OddsButton
            key={p}
            selectionKey={selectionKey(match.id, 'BOOST', boost.id)}
            odds={boost.odds}
            was={boost.was}
            label={p}
            ariaLabel={`${event}: ${pickName}, boosted from ${boost.was}`}
          />
        ) : (
          <OddsButton
            key={p}
            selectionKey={selectionKey(match.id, '1X2', p)}
            odds={match.odds[p]!}
            label={p}
            live={Boolean(match.live)}
            ariaLabel={`${event}: ${pickName}`}
          />
        )
      })}
      {match.ou && (
        <>
          <OddsButton
            selectionKey={selectionKey(match.id, 'OU', 'O')}
            odds={match.ou.over}
            label={`O${match.ou.line}`}
            live={Boolean(match.live)}
            ariaLabel={`${event}: Over ${match.ou.line}`}
            className="hidden whitespace-nowrap sm:flex"
          />
          <OddsButton
            selectionKey={selectionKey(match.id, 'OU', 'U')}
            odds={match.ou.under}
            label={`U${match.ou.line}`}
            live={Boolean(match.live)}
            ariaLabel={`${event}: Under ${match.ou.line}`}
            className="hidden whitespace-nowrap sm:flex"
          />
        </>
      )}
    </div>
  )
}

const rowClass =
  'flex flex-col gap-2 border-b border-border px-3 py-3 last:border-0 md:flex-row md:items-center md:gap-4'

export async function MatchRow({ match, showContext = true }: { match: Match; showContext?: boolean }) {
  const eventHref = `/event/${match.id}`

  if (match.live) {
    const locale = await getLocale()
    return (
      <li className={rowClass}>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="flex min-w-0 items-center gap-1.5 text-xs font-bold">
            <span className="flex shrink-0 items-center gap-1 text-destructive">
              <span className="size-1.5 animate-pulse rounded-full bg-destructive" aria-hidden="true" />
              LIVE
            </span>
            <span className="truncate">{phaseLabel(match, locale)}</span>
          </p>
          <Link href={eventHref} className="text-sm font-bold hover:text-primary">
            <LiveScoreLines match={match} />
          </Link>
          {scoreStyle(match) !== 'sets' && <MomentumBar matchId={match.id} home={match.home} away={match.away} />}
          <div className={showContext ? 'flex items-center justify-between gap-2' : 'flex justify-end'}>
            {showContext && <MatchContext match={match} />}
            <MarketsLink match={match} />
          </div>
        </div>
        <OddsCells match={match} />
      </li>
    )
  }

  return (
    <li className={rowClass}>
      <div className="grid min-w-0 flex-1 grid-cols-[max-content_minmax(0,1fr)_max-content] items-center gap-3 md:min-w-56">
        <Kickoff match={match} />
        <div className="flex min-w-0 flex-col gap-0.5 text-sm font-bold">
          <Link href={eventHref} className="flex flex-col gap-0.5 hover:text-primary">
            <span className="text-pretty break-words">{match.home}</span>
            <span className="text-pretty break-words">{match.away}</span>
          </Link>
          {showContext && <MatchContext match={match} />}
        </div>
        <MarketsLink match={match} />
      </div>
      <OddsCells match={match} />
    </li>
  )
}

export function MatchList({
  title,
  matches,
  action,
  sportId,
}: {
  title: string
  matches: Match[]
  action?: React.ReactNode
  sportId?: string
}) {
  if (matches.length === 0) return null
  return (
    <section className="overflow-hidden rounded-xl bg-surface" aria-label={title}>
      <header className="flex items-center justify-between bg-surface-2 px-3 py-2.5">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-extrabold">
          {sportId && <SportIcon sportId={sportId} size={16} className="text-muted-foreground" />}
          <span className="truncate">{title}</span>
        </h2>
        {action}
      </header>
      <ul>
        {matches.map((m) => (
          <MatchRow key={m.id} match={m} />
        ))}
      </ul>
    </section>
  )
}
