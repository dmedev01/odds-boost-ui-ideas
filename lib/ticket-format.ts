const TZ = 'Africa/Douala'

function parts(value: Date | string | number) {
  const date = new Date(value)
  return {
    day: date.toLocaleDateString('en-GB', { weekday: 'short', timeZone: TZ }),
    dayMonth: date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', timeZone: TZ }),
    year: date.toLocaleDateString('en-GB', { year: 'numeric', timeZone: TZ }),
    time: date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ }),
  }
}

/** "Wed 09/12/2026 · 08:44" — when a ticket was placed. */
export function formatPlacedAt(value: Date | string | number) {
  const p = parts(value)
  return `${p.day} ${p.dayMonth}/${p.year} · ${p.time}`
}

/** "Sat 13/12 · 16:00" — when a match kicks off. */
export function formatKickoff(value: Date | string | number) {
  const p = parts(value)
  return `${p.day} ${p.dayMonth} · ${p.time}`
}
