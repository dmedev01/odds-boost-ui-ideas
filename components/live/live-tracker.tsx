'use client'

import { useId, useState } from 'react'
import { Activity, ChevronDown } from 'lucide-react'
import { momentum } from '@/lib/data/live'
import type { ScoreStyle } from '@/lib/data/score-style'
import { cn } from '@/lib/utils'
import { useLiveBucket } from './live-clock'

export interface TrackerLabels {
  title: string
  show: string
  hide: string
  danger: string
  attack: string
  safe: string
  serving: string
  possession: string
  dangerous: string
  shots: string
  corners: string
  fouls: string
  aces: string
  errors: string
  points: string
}

function seeded(key: string, min: number, max: number) {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0
  return min + ((h >>> 0) % (max - min + 1))
}

interface Stat {
  label: string
  home: number
  away: number
  unit?: string
}

function statsFor(style: ScoreStyle, matchId: string, possession: number, labels: TrackerLabels): Stat[] {
  const pair = (key: string, min: number, max: number) => ({
    home: seeded(`${matchId}:${key}:h`, min, max),
    away: seeded(`${matchId}:${key}:a`, min, max),
  })
  const share = { home: possession, away: 100 - possession, unit: '%' }
  if (style === 'sets') {
    return [
      { label: labels.aces, ...pair('aces', 1, 9) },
      { label: labels.errors, ...pair('errors', 3, 15) },
      { label: labels.points, ...pair('points', 30, 80) },
    ]
  }
  if (style === 'periods') {
    return [{ label: labels.possession, ...share }, { label: labels.fouls, ...pair('fouls', 6, 18) }]
  }
  return [
    { label: labels.possession, ...share },
    { label: labels.dangerous, ...pair('danger', 15, 60) },
    { label: labels.shots, ...pair('shots', 1, 9) },
    { label: labels.corners, ...pair('corners', 1, 8) },
  ]
}

/** Pitch view driven by the shared live clock. Always shown from desktop width; on phones it opens on request. */
export function LiveTracker({
  matchId,
  home,
  away,
  style,
  serving,
  labels,
}: {
  matchId: string
  home: string
  away: string
  style: ScoreStyle
  serving?: 'home' | 'away'
  labels: TrackerLabels
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const bucket = useLiveBucket()
  const pressure = momentum(matchId, bucket)
  const wobble = Math.sin(bucket * 1.7 + seeded(matchId, 0, 996))

  const sets = style === 'sets'
  const serverIsHome = serving !== 'away'
  const zone = sets ? null : pressure > 0.15 ? 'home' : pressure < -0.15 ? 'away' : null
  const ballX = sets ? (serverIsHome ? 9 : 91) : 50 + pressure * 40
  const ballY = 50 + wobble * 30
  const status = sets
    ? `${labels.serving}: ${serverIsHome ? home : away}`
    : zone
      ? `${Math.abs(pressure) > 0.6 ? labels.danger : labels.attack} · ${zone === 'home' ? home : away}`
      : labels.safe
  const stats = statsFor(style, matchId, Math.round(50 + pressure * 12), labels)

  return (
    <section aria-label={labels.title} className="flex flex-col gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-surface px-4 text-sm font-bold hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
      >
        <span className="flex items-center gap-2">
          <Activity className="size-4 text-primary" aria-hidden="true" />
          {open ? labels.hide : labels.show}
        </span>
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      <div id={panelId} className={cn('flex-col gap-3 rounded-xl bg-surface p-3', open ? 'flex' : 'hidden', 'lg:flex')}>
        <h2 className="text-sm font-extrabold max-lg:sr-only">{labels.title}</h2>

        <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-surface-2" aria-hidden="true">
          <div className="absolute inset-2 rounded-sm border border-foreground/15" />
          {sets ? (
            <>
              <div className="absolute inset-y-2 left-1/2 w-0.5 -translate-x-1/2 bg-foreground/30" />
              <div className="absolute inset-x-2 top-1/2 h-px bg-foreground/10" />
            </>
          ) : (
            <>
              <div className="absolute inset-y-2 left-1/2 w-px bg-foreground/15" />
              <div className="absolute left-1/2 top-1/2 aspect-square h-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/15" />
              <div className="absolute left-2 top-1/2 h-1/2 w-[14%] -translate-y-1/2 border border-l-0 border-foreground/15" />
              <div className="absolute right-2 top-1/2 h-1/2 w-[14%] -translate-y-1/2 border border-r-0 border-foreground/15" />
            </>
          )}
          {zone && (
            <div
              className={cn(
                'absolute inset-y-2 w-1/3 transition-colors duration-700',
                zone === 'home' ? 'right-2 bg-primary/20' : 'left-2 bg-muted-foreground/20',
              )}
            />
          )}
          <span className="absolute left-3 top-2.5 max-w-[42%] truncate text-xs font-bold text-muted-foreground">{home}</span>
          <span className="absolute right-3 top-2.5 max-w-[42%] truncate text-right text-xs font-bold text-muted-foreground">
            {away}
          </span>
          <span
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-4 ring-primary/40 transition-[left,top] duration-1000 ease-out motion-reduce:transition-none"
            style={{ left: `${ballX}%`, top: `${ballY}%` }}
          />
        </div>

        <p role="status" className="text-center text-sm font-bold">
          {status}
        </p>

        <ul className="flex flex-col gap-2.5">
          {stats.map((s) => {
            const homeShare = Math.round((s.home / Math.max(1, s.home + s.away)) * 100)
            return (
              <li key={s.label} className="flex flex-col gap-1">
                <span className="sr-only">{`${s.label}: ${home} ${s.home}${s.unit ?? ''}, ${away} ${s.away}${s.unit ?? ''}`}</span>
                <span aria-hidden="true" className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
                  <span>
                    {s.home}
                    {s.unit}
                  </span>
                  <span className="truncate font-semibold text-muted-foreground">{s.label}</span>
                  <span>
                    {s.away}
                    {s.unit}
                  </span>
                </span>
                <span aria-hidden="true" className="flex h-1 gap-0.5 overflow-hidden rounded-full">
                  <span className="bg-primary transition-[width] duration-700" style={{ width: `${homeShare}%` }} />
                  <span className="flex-1 bg-muted-foreground/40" />
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
