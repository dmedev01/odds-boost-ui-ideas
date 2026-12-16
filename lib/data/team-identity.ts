import { COUNTRY_CODES } from './flags'

export type KitPattern = 'plain' | 'halves' | 'stripes' | 'band' | 'hoops'

export interface Kit {
  /** Shirt colour, then trim / second colour. Team data from the feed, not tenant theming. */
  colors: [string, string]
  pattern: KitPattern
}

export interface TeamIdentity {
  kind: 'club' | 'national'
  crest?: string
  kit?: Kit
  /** Only ever set for national teams: a flag is never a club's identity. */
  flag?: string
}

/** Crest URLs keyed by team name. Fill from the feed's participant logo field; empty until the feed exposes it. */
const CRESTS: Record<string, string> = {}

const KITS: Record<string, Kit> = {
  'Galatasaray SK': { colors: ['#a90432', '#fdb912'], pattern: 'halves' },
  'Feyenoord Rotterdam': { colors: ['#e30613', '#ffffff'], pattern: 'halves' },
  'Ajax Amsterdam': { colors: ['#ffffff', '#d2122e'], pattern: 'band' },
  'PSV Eindhoven': { colors: ['#ed1c24', '#ffffff'], pattern: 'stripes' },
  'Willem II Tilburg': { colors: ['#e2001a', '#ffffff'], pattern: 'stripes' },
  'FC Barcelona': { colors: ['#a50044', '#004d98'], pattern: 'stripes' },
  'Inter Milan': { colors: ['#0068a8', '#000000'], pattern: 'stripes' },
  'Inter Milano': { colors: ['#0068a8', '#000000'], pattern: 'stripes' },
  'Juventus Turin': { colors: ['#000000', '#ffffff'], pattern: 'stripes' },
  'Paris Saint-Germain': { colors: ['#004170', '#da291c'], pattern: 'band' },
  'Bayern Munich': { colors: ['#dc052d', '#ffffff'], pattern: 'plain' },
  'Liverpool FC': { colors: ['#c8102e', '#ffffff'], pattern: 'plain' },
  'Arsenal FC': { colors: ['#ef0107', '#ffffff'], pattern: 'plain' },
  'Chelsea FC': { colors: ['#034694', '#ffffff'], pattern: 'plain' },
  'Manchester City': { colors: ['#6cabdd', '#ffffff'], pattern: 'plain' },
  'Manchester United': { colors: ['#da291c', '#000000'], pattern: 'plain' },
  'Celtic FC': { colors: ['#018749', '#ffffff'], pattern: 'hoops' },
  Cameroon: { colors: ['#007a5e', '#fcd116'], pattern: 'plain' },
  Egypt: { colors: ['#c8102e', '#ffffff'], pattern: 'plain' },
}

export type IdentityLevel = 'crest' | 'kit' | 'flag' | 'placeholder'

const LEVELS: IdentityLevel[] = ['crest', 'kit', 'flag', 'placeholder']

function hasLevel(identity: TeamIdentity, level: IdentityLevel) {
  if (level === 'crest') return Boolean(identity.crest)
  if (level === 'kit') return Boolean(identity.kit)
  if (level === 'flag') return Boolean(identity.flag)
  return true
}

/**
 * Teams in the same match always show the same kind of mark: the first level, in order of
 * preference, that every team has. `skipCrest` drops crests when one failed to load.
 */
export function sharedIdentityLevel(identities: TeamIdentity[], skipCrest = false): IdentityLevel {
  return (
    LEVELS.find((level) => !(skipCrest && level === 'crest') && identities.every((i) => hasLevel(i, level))) ??
    'placeholder'
  )
}

/**
 * Club: crest, then kit, then neutral placeholder.
 * National team: crest, then kit, then flag, then neutral placeholder.
 * A team is national when its name is a country we know; everything else is treated as a club.
 */
export function teamIdentity(team: string, crest?: string): TeamIdentity {
  const flag = COUNTRY_CODES[team]
  return {
    kind: flag ? 'national' : 'club',
    crest: crest || CRESTS[team],
    kit: KITS[team],
    flag,
  }
}
