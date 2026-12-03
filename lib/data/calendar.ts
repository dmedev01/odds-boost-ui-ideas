import { resultDayKey } from './results'
import { MATCHES, type Match } from './sports'

export const CALENDAR_DAYS = 7
const DAY = 86_400_000

export interface CalendarDay {
  key: string
  offset: number
  at: number
  matches: Match[]
}

/** Upcoming (not yet started) matches for the next seven Cameroon days, soonest first. */
export function getCalendar(now = Date.now()): CalendarDay[] {
  const upcoming = MATCHES.filter((m) => !m.live && m.startsAt > now).sort((a, b) => a.startsAt - b.startsAt)
  return Array.from({ length: CALENDAR_DAYS }, (_, offset) => {
    const at = now + offset * DAY
    const key = resultDayKey(at)
    return { key, offset, at, matches: upcoming.filter((m) => resultDayKey(m.startsAt) === key) }
  })
}
