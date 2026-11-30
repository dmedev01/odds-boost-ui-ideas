import { AlertCircle } from 'lucide-react'
import {
  ACCA_BOOST_MAX_LEGS,
  ACCA_BOOST_MAX_PCT,
  ACCA_BOOST_MAX_STAKE,
  ACCA_BOOST_MIN_LEGS,
  ACCA_BOOST_MIN_ODDS,
  ACCA_BOOST_MIN_STAKE,
  type AccaBoost,
} from '@/lib/data/sports'
import { formatMoney, formatOdds } from '@/lib/format'
import { cn } from '@/lib/utils'

function picks(n: number) {
  return `${n} ${n === 1 ? 'pick' : 'picks'}`
}

function headline(boost: AccaBoost) {
  switch (boost.state) {
    case 'active':
    case 'max':
      return `Boost +${boost.pct}%`
    case 'stake':
      return `Boost +${boost.tierPct}% on hold`
    case 'over':
      return 'No boost'
    default:
      return 'Accumulator Boost'
  }
}

function guidance(boost: AccaBoost) {
  const { state, counted, next } = boost
  if (state === 'over') {
    const extra = counted - ACCA_BOOST_MAX_LEGS
    return `The boost pays on ${ACCA_BOOST_MIN_LEGS} to ${ACCA_BOOST_MAX_LEGS} picks. Remove ${picks(extra)} to get +${ACCA_BOOST_MAX_PCT}%.`
  }
  if (state === 'stake') {
    return `The boost needs a stake from ${formatMoney(ACCA_BOOST_MIN_STAKE)} to ${formatMoney(ACCA_BOOST_MAX_STAKE)}.`
  }
  if (state === 'max') return `Top step reached. Adding another pick removes the boost.`
  if (!next) return null
  const needed = next.legs - counted
  return state === 'build'
    ? `Add ${picks(needed)} at odds ${formatOdds(ACCA_BOOST_MIN_ODDS)}+ to get +${next.pct}%.`
    : `Add 1 more pick to get +${next.pct}%.`
}

export function BoostLadder({ boost, extraWin }: { boost: AccaBoost; extraWin: number }) {
  const { state, counted, lowOdds } = boost
  const paying = state === 'active' || state === 'max'
  const warn = state === 'over' || state === 'stake'
  const message = guidance(boost)

  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 rounded-lg p-3',
        warn ? 'bg-surface-2 ring-1 ring-destructive/50' : 'bg-boost/10',
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className={cn('text-sm font-extrabold', warn ? 'text-foreground' : 'text-boost')}>{headline(boost)}</p>
        {paying ? (
          <p className="shrink-0 text-sm font-extrabold text-success">+{formatMoney(extraWin)}</p>
        ) : (
          <p className="shrink-0 text-xs font-bold text-muted-foreground">
            {state === 'over' ? picks(counted) : `${counted}/${ACCA_BOOST_MAX_LEGS}`}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <ol
          className="flex gap-0.5"
          aria-label={`${counted} counted ${counted === 1 ? 'pick' : 'picks'}. The boost pays on ${ACCA_BOOST_MIN_LEGS} to ${ACCA_BOOST_MAX_LEGS} picks.`}
        >
          {Array.from({ length: ACCA_BOOST_MAX_LEGS }, (_, i) => {
            const leg = i + 1
            const filled = leg <= counted
            const current = paying && leg === counted
            return (
              <li
                key={leg}
                aria-hidden="true"
                className={cn(
                  'h-2 min-w-0 flex-1 rounded-full',
                  leg < ACCA_BOOST_MIN_LEGS && 'max-w-2',
                  filled ? (state === 'over' || state === 'stake' ? 'bg-muted-foreground/60' : 'bg-boost') : 'bg-surface-2',
                  current && 'ring-2 ring-boost/40',
                  !warn && !filled && 'bg-background',
                )}
              />
            )
          })}
        </ol>
        <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
          <span>{ACCA_BOOST_MIN_LEGS} picks +3%</span>
          <span>
            {ACCA_BOOST_MAX_LEGS} picks +{ACCA_BOOST_MAX_PCT}%
          </span>
        </div>
      </div>

      {message && (
        <p className={cn('flex gap-1.5 text-xs leading-relaxed', warn ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
          {warn && <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden="true" />}
          {message}
        </p>
      )}

      {lowOdds > 0 && (
        <p className="flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {lowOdds === 1
            ? `1 pick is under odds ${formatOdds(ACCA_BOOST_MIN_ODDS)} and doesn't count toward the boost.`
            : `${lowOdds} picks are under odds ${formatOdds(ACCA_BOOST_MIN_ODDS)} and don't count toward the boost.`}
        </p>
      )}
    </div>
  )
}
