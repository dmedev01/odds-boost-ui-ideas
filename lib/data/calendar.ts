import { resultDayKey } from './results'
import { MATCHES, type Match } from './sports'

export const CALENDAR_DAYS = 7
/** Furthest date a player can pick, counted from today. */
export const CALENDAR_MAX_DAYS = 30
const DAY = 86_400_000
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/

export interface CalendarDay {
  key: string
  offset: number
  at: number
  matches: Match[]
}

/** Midday in Cameroon (UTC+1, no daylight saving) for a YYYY-MM-DD key. */
const noonOf = (key: string) => Date.parse(`${key}T12:00:00+01:00`)

function upcomingMatches(now: number) {
  return MATCHES.filter((m) => !m.live && m.startsAt > now).sort((a, b) => a.startsAt - b.startsAt)
}

/** Upcoming (not yet started) matches for the next seven Cameroon days, soonest first. */
export function getCalendar(now = Date.now()): CalendarDay[] {
  const upcoming = upcomingMatches(now)
  return Array.from({ length: CALENDAR_DAYS }, (_, offset) => {
    const at = now + offset * DAY
    const key = resultDayKey(at)
    return { key, offset, at, matches: upcoming.filter((m) => resultDayKey(m.startsAt) === key) }
  })
}

/** First and last dates a player can choose, as YYYY-MM-DD keys. */
export function getCalendarRange(now = Date.now()) {
  return { min: resultDayKey(now), max: resultDayKey(now + CALENDAR_MAX_DAYS * DAY) }
}

/** One chosen day from today up to CALENDAR_MAX_DAYS ahead, or null for an invalid or out-of-range date. */
export function getCalendarDay(key: string, now = Date.now()): CalendarDay | null {
  if (!DAY_KEY.test(key)) return null
  const at = noonOf(key)
  if (Number.isNaN(at) || resultDayKey(at) !== key) return null
  const offset = Math.round((at - noonOf(resultDayKey(now))) / DAY)
  if (offset < 0 || offset > CALENDAR_MAX_DAYS) return null
  const matches = upcomingMatches(now).filter((m) => resultDayKey(m.startsAt) === key)
  return { key, offset, at, matches }
}
