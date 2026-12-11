import { SportIcon } from '@/components/sports/sport-icon'
import { cn } from '@/lib/utils'

/**
 * Single-colour league marks from theSVG.org, drawn in currentColor so they match the line sport icons.
 * Add a file to /public/images/tournaments and a row here to give another competition its mark.
 * `countries` limits shared names (Premier League exists in England and Russia); '' is the feed's blank country.
 */
const LOGOS: Record<string, { src: string; countries?: string[] }> = {
  'Premier League': { src: '/images/tournaments/premier-league.svg', countries: ['', 'England'] },
  NBA: { src: '/images/tournaments/nba.svg' },
  NHL: { src: '/images/tournaments/nhl.svg' },
  MLB: { src: '/images/tournaments/mlb.svg' },
}

function logoFor(name: string, country = '') {
  const logo = LOGOS[name]
  if (!logo || (logo.countries && !logo.countries.includes(country))) return undefined
  return logo.src
}

export function TournamentIcon({
  name,
  country,
  sportId,
  size = 16,
  className,
}: {
  name: string
  country?: string
  sportId: string
  size?: number
  className?: string
}) {
  const src = logoFor(name, country)
  if (!src) return <SportIcon sportId={sportId} size={size} className={className} />
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 bg-current', className)}
      style={{
        width: size,
        height: size,
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
    />
  )
}
