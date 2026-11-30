import { ACCA_BOOST_TIERS, accaBoostPct } from '@/lib/data/sports'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

const TOP_TIER = ACCA_BOOST_TIERS[ACCA_BOOST_TIERS.length - 1]
const MAX_LEGS = TOP_TIER.legs

export function BoostLadder({ legs, extraWin }: { legs: number; extraWin: number }) {
  const pct = accaBoostPct(legs)
  const next = ACCA_BOOST_TIERS.find((t) => t.legs > legs)
  const shownLegs = Math.min(legs, MAX_LEGS)

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-boost/10 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-extrabold text-boost">{pct > 0 ? `Boost +${pct}% unlocked` : 'Boost Ladder'}</p>
        {pct > 0 && <p className="text-xs font-bold text-success">+{formatMoney(extraWin)}</p>}
      </div>

      <div
        role="progressbar"
        aria-label="Boost Ladder progress"
        aria-valuemin={0}
        aria-valuemax={MAX_LEGS}
        aria-valuenow={shownLegs}
        aria-valuetext={`${shownLegs} of ${MAX_LEGS} legs, +${pct}% boost`}
        className="flex min-w-0 gap-0.5"
      >
        {Array.from({ length: MAX_LEGS }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn('h-2 min-w-0 flex-1 rounded-sm transition-colors', i < legs ? 'bg-boost' : 'bg-surface-2')}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-muted-foreground">
        <span>{`${shownLegs} of ${MAX_LEGS} legs`}</span>
        <span>{`Max +${TOP_TIER.pct}%`}</span>
      </div>

      <p className="text-xs text-muted-foreground">
        {next
          ? `Add ${next.legs - legs} more ${next.legs - legs === 1 ? 'leg' : 'legs'} to reach +${next.pct}%`
          : 'Top of the ladder. Maximum boost applied.'}
      </p>
    </div>
  )
}
