/**
 * Every player action a maintenance window can pause. Each one is enforced on the server
 * (the matching server action refuses it) and greyed out in the UI.
 */
export const MAINTENANCE_ACTIONS = [
  'bet',
  'jackpot',
  'hippique',
  'lottery',
  'instantGames',
  'deposit',
  'withdraw',
] as const

export type MaintenanceAction = (typeof MAINTENANCE_ACTIONS)[number]

export interface Maintenance {
  start: number
  end: number
  /** Hours before `start` that the notice appears. */
  noticeHours: number
  /** true = stays available during the window, false = paused. */
  actions: Record<MaintenanceAction, boolean>
}

/** @deprecated kept for callers that only need the times */
export type MaintenanceWindow = Pick<Maintenance, 'start' | 'end'>

const DEFAULT_NOTICE_HOURS = 72

/**
 * Parses the MAINTENANCE setting, e.g.
 * {"startsAt":"2026-12-17T01:00:00Z","endsAt":"2026-12-17T03:00:00Z","noticeHours":72,
 *  "actions":{"bet":false,"jackpot":false,"hippique":false,"lottery":false,"instantGames":false,"deposit":false,"withdraw":true}}
 * An action left out of "actions" is paused, so a new action is never accidentally live during a window.
 * Anything malformed is ignored (logged), so a typo can never take the whole site down.
 */
export function parseMaintenance(raw: string | undefined | null): Maintenance | null {
  if (!raw || !raw.trim() || raw.trim() === 'off') return null
  try {
    const json = JSON.parse(raw) as Record<string, unknown>
    const start = Date.parse(String(json.startsAt))
    const end = Date.parse(String(json.endsAt))
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new Error('startsAt/endsAt')
    const lead = Number(json.noticeHours ?? DEFAULT_NOTICE_HOURS)
    const given = (json.actions ?? {}) as Record<string, unknown>
    const actions = Object.fromEntries(MAINTENANCE_ACTIONS.map((a) => [a, given[a] === true])) as Maintenance['actions']
    return { start, end, noticeHours: Number.isFinite(lead) && lead >= 0 ? lead : DEFAULT_NOTICE_HOURS, actions }
  } catch (error) {
    console.error('[maintenance] ignoring invalid MAINTENANCE setting', error)
    return null
  }
}

/**
 * Server only. Reads the MAINTENANCE env var ("off" or empty = nothing planned).
 * When unset, this design repo shows a demo window: tomorrow 02:00-04:00 Cameroon time.
 */
export function getMaintenance(now = Date.now()): Maintenance | null {
  const raw = process.env.MAINTENANCE
  if (raw !== undefined) return parseMaintenance(raw)
  const d = new Date(now + 3_600_000)
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 1)
  return {
    start,
    end: start + 2 * 3_600_000,
    noticeHours: DEFAULT_NOTICE_HOURS,
    actions: { bet: false, jackpot: false, hippique: false, lottery: false, instantGames: false, deposit: false, withdraw: true },
  }
}

export function maintenancePhase(m: MaintenanceWindow & { noticeHours?: number } | null, now = Date.now()): 'upcoming' | 'active' | null {
  if (!m || now >= m.end) return null
  if (now >= m.start) return 'active'
  return m.start - now <= (m.noticeHours ?? DEFAULT_NOTICE_HOURS) * 3_600_000 ? 'upcoming' : null
}

export function isPaused(m: Maintenance | null, action: MaintenanceAction, now = Date.now()) {
  return maintenancePhase(m, now) === 'active' && !m!.actions[action]
}

export function pausedActions(m: Maintenance) {
  return MAINTENANCE_ACTIONS.filter((a) => !m.actions[a])
}

/** Server-action guard: an error message when `action` is paused right now, otherwise null. */
export function maintenanceError(action: MaintenanceAction): string | null {
  const m = getMaintenance()
  if (!isPaused(m, action)) return null
  const until = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Douala', hour: '2-digit', minute: '2-digit' }).format(m!.end)
  return `Paused for maintenance until ${until} (Cameroon time). Your balance and open bets are safe.`
}
