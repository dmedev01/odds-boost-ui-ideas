export interface MaintenanceWindow {
  start: number
  end: number
}

/** Show the notice this long before the window opens. */
export const NOTICE_LEAD = 72 * 3_600_000

/**
 * Stand-in for the back office setting. Returns tomorrow 02:00-04:00 Cameroon time (UTC+1, no DST)
 * so the notice is always visible in this design repo. Return null when nothing is planned.
 */
export function getMaintenanceWindow(now = Date.now()): MaintenanceWindow | null {
  const d = new Date(now + 3_600_000)
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 1)
  return { start, end: start + 2 * 3_600_000 }
}

export function maintenancePhase(w: MaintenanceWindow | null, now = Date.now()): 'upcoming' | 'active' | null {
  if (!w || now >= w.end) return null
  if (now >= w.start) return 'active'
  return w.start - now <= NOTICE_LEAD ? 'upcoming' : null
}
