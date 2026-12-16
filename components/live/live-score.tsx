import { MatchBadges, TeamBadge } from '@/components/sports/team-badge'
import { periodLabel, scoreStyle, scoreSummary } from '@/lib/data/score-style'
import type { Match } from '@/lib/data/sports'
import { cn } from '@/lib/utils'

const SIDES = [0, 1] as const

function ServeDot({ label }: { label?: string }) {
  return (
    <span className="size-1.5 shrink-0 rounded-full bg-success" aria-hidden={label ? undefined : true}>
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

/** Two team lines with the score columns each sport needs, sized for list rows. */
export function LiveScoreLines({ match }: { match: Match }) {
  const live = match.live
  if (!live) return null
  const style = scoreStyle(match)
  const periods = style === 'goals' ? [] : (live.periods ?? [])
  const names = [match.home, match.away]

  return (
    <span className="flex flex-col gap-0.5">
      <span className="sr-only">{scoreSummary(match)}</span>
      {SIDES.map((side) => (
        <span key={side} aria-hidden="true" className="flex items-center gap-2">
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="truncate">{names[side]}</span>
            {live.serving === (side === 0 ? 'home' : 'away') && <ServeDot />}
          </span>
          <span className="flex shrink-0 items-center gap-1 tabular-nums">
            {periods.map((p, i) => (
              <span
                key={i}
                className={cn(
                  'min-w-4 text-center text-xs',
                  style === 'sets' && i === periods.length - 1 ? 'text-foreground' : 'font-semibold text-muted-foreground',
                )}
              >
                {p[side]}
              </span>
            ))}
            {live.point && <span className="min-w-8 text-center text-xs text-primary">({live.point[side]})</span>}
            <span className="min-w-5 text-right text-primary">{live.score[side]}</span>
          </span>
        </span>
      ))}
    </span>
  )
}

export interface ScoreboardLabels {
  caption: string
  team: string
  sets: string
  total: string
  point: string
  serving: string
}

/** Full period-by-period table for the event page. Only used for set and period sports. */
export function Scoreboard({ match, labels }: { match: Match; labels: ScoreboardLabels }) {
  const live = match.live
  if (!live) return null
  const style = scoreStyle(match)
  if (style === 'goals') return null
  const periods = live.periods ?? []
  const names = [match.home, match.away]

  return (
    <table className="w-full table-fixed text-sm tabular-nums">
      <caption className="sr-only">{labels.caption}</caption>
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th scope="col" className="pb-1 text-left font-semibold">
            <span className="sr-only">{labels.team}</span>
          </th>
          {periods.map((_, i) => (
            <th key={i} scope="col" className="w-8 pb-1 text-center font-semibold">
              {periodLabel(match.sport, i)}
            </th>
          ))}
          {live.point && (
            <th scope="col" className="w-10 pb-1 text-center font-semibold">
              {labels.point}
            </th>
          )}
          <th scope="col" className="w-12 pb-1 text-right font-semibold">
            {style === 'sets' ? labels.sets : labels.total}
          </th>
        </tr>
      </thead>
      <MatchBadges teams={[{ team: match.home }, { team: match.away }]}>
      <tbody>
        {SIDES.map((side) => (
          <tr key={side} className="border-t border-border">
            <th scope="row" className="py-1.5 text-left font-bold">
              <span className="flex min-w-0 items-center gap-1.5">
                <TeamBadge team={side === 0 ? match.home : match.away} />
                <span className="truncate">{names[side]}</span>
                {live.serving === (side === 0 ? 'home' : 'away') && <ServeDot label={labels.serving} />}
              </span>
            </th>
            {periods.map((p, i) => (
              <td
                key={i}
                className={cn(
                  'py-1.5 text-center',
                  i === periods.length - 1 ? 'font-bold text-foreground' : 'font-semibold text-muted-foreground',
                )}
              >
                {p[side]}
              </td>
            ))}
            {live.point && <td className="py-1.5 text-center font-bold text-primary">{live.point[side]}</td>}
            <td className="py-1.5 text-right text-base font-extrabold text-primary">{live.score[side]}</td>
          </tr>
        ))}
      </tbody>
      </MatchBadges>
    </table>
  )
}
