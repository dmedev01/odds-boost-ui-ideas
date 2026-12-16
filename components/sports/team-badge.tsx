'use client'

import { Shield } from 'lucide-react'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { Flag } from '@/components/sports/flag'
import { TeamCrest } from '@/components/sports/team-crest'
import { sharedIdentityLevel, teamIdentity, type IdentityLevel, type Kit } from '@/lib/data/team-identity'
import { cn } from '@/lib/utils'

const SHIRT = 'M8 3 4 5 2 9.2l3 1.5 1-1V21h12V9.7l1 1 3-1.5L20 5l-4-2c-.6 1.5-2 2.4-4 2.4S8.6 4.5 8 3Z'

function KitIcon({ kit, id }: { kit: Kit; id: string }) {
  const [main, second] = kit.colors
  const clip = `kit-${id}`
  return (
    <svg viewBox="0 0 24 24" className="size-full" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={SHIRT} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="24" height="24" fill={main} />
        {kit.pattern === 'halves' && <rect x="12" width="12" height="24" fill={second} />}
        {kit.pattern === 'band' && <rect x="10" width="4" height="24" fill={second} />}
        {kit.pattern === 'stripes' && [7.5, 11, 14.5].map((x) => <rect key={x} x={x} width="2" height="24" fill={second} />)}
        {kit.pattern === 'hoops' && [9, 13, 17].map((y) => <rect key={y} y={y} width="24" height="2" fill={second} />)}
        {kit.pattern === 'plain' && <path d="M8 3c.6 1.5 2 2.4 4 2.4s3.4-.9 4-2.4" fill="none" stroke={second} strokeWidth="1.6" />}
      </g>
      <path d={SHIRT} fill="none" className="stroke-border" strokeWidth="0.8" strokeLinejoin="round" />
    </svg>
  )
}

function Placeholder() {
  return <Shield className="size-[70%] text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
}

const SIZES = {
  sm: 'size-4',
  lg: 'size-10',
} as const

type Group = { level: IdentityLevel; crestFailed: () => void }
const MatchBadgeContext = createContext<Group | null>(null)

/**
 * Wrap both teams of one match. Every badge inside shows the same kind of mark: the first of
 * crest, kit, flag, neutral that all teams have. If any crest fails to load, all drop together.
 */
export function MatchBadges({ teams, children }: { teams: { team: string; crest?: string }[]; children: ReactNode }) {
  const [skipCrest, setSkipCrest] = useState(false)
  const level = sharedIdentityLevel(
    teams.map((t) => teamIdentity(t.team, t.crest)),
    skipCrest,
  )
  return (
    <MatchBadgeContext.Provider value={{ level, crestFailed: () => setSkipCrest(true) }}>{children}</MatchBadgeContext.Provider>
  )
}

/** Decorative team mark beside the team name. Fixed box, so nothing shifts while a crest loads or falls back. */
export function TeamBadge({
  team,
  crest,
  size = 'sm',
  className,
}: {
  team: string
  /** Logo URL from the feed, when present. */
  crest?: string
  size?: keyof typeof SIZES
  className?: string
}) {
  const group = useContext(MatchBadgeContext)
  const [ownCrestFailed, setOwnCrestFailed] = useState(false)
  const identity = teamIdentity(team, crest)
  const id = team.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const level = group?.level ?? sharedIdentityLevel([identity], ownCrestFailed)
  const crestFailed = group?.crestFailed ?? (() => setOwnCrestFailed(true))

  return (
    <span
      aria-hidden="true"
      data-identity={level}
      className={cn('grid shrink-0 place-items-center overflow-hidden', SIZES[size], className)}
    >
      {level === 'crest' && identity.crest ? (
        <TeamCrest src={identity.crest} onFail={crestFailed} />
      ) : level === 'kit' && identity.kit ? (
        <KitIcon kit={identity.kit} id={id} />
      ) : level === 'flag' && identity.flag ? (
        <Flag code={identity.flag} className="h-auto w-full rounded-[2px]" />
      ) : (
        <Placeholder />
      )}
    </span>
  )
}
