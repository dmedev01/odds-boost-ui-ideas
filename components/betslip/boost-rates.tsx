'use client'

import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { ACCA_BOOST_MAX_LEGS, ACCA_BOOST_TIERS } from '@/lib/data/sports'
import { cn } from '@/lib/utils'

export function BoostRates({ counted, applied }: { counted: number; applied?: number }) {
  const { locale } = useI18n()
  const fr = locale === 'fr'
  const [open, setOpen] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  const next = ACCA_BOOST_TIERS.find((t) => t.legs > counted)
  const focusLegs = ACCA_BOOST_TIERS.some((t) => t.legs === counted) ? counted : (next?.legs ?? ACCA_BOOST_MAX_LEGS)

  // Keep the player's own tier in view: the table is capped to a few rows so the slip never runs off-screen.
  useEffect(() => {
    const box = scroller.current
    const row = box?.querySelector<HTMLElement>(`[data-legs="${focusLegs}"]`)
    if (!open || !box || !row) return
    const head = box.querySelector('thead')?.getBoundingClientRect().height ?? 0
    const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    box.scrollTop = Math.max(0, top - head - row.offsetHeight)
  }, [open, focusLegs])

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="min-w-0 border-t border-border text-sm"
    >
      <summary className="cursor-pointer py-3 font-bold text-foreground">
        {fr ? 'Voir tous les taux' : 'View all rates'}
      </summary>
      <div ref={scroller} className="max-h-52 overflow-y-auto overscroll-contain rounded-md">
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">
            {fr ? 'Taux par nombre exact de sélections admissibles' : 'Rates by exact qualifying selection count'}
          </caption>
          <thead className="text-muted-foreground">
            <tr>
              <th scope="col" className="sticky top-0 bg-surface-2 py-1.5 font-semibold">
                {fr ? 'Sélections admissibles' : 'Qualifying picks'}
              </th>
              <th scope="col" className="sticky top-0 bg-surface-2 py-1.5 text-right font-semibold">
                Boost
              </th>
            </tr>
          </thead>
          <tbody>
            {ACCA_BOOST_TIERS.map(({ legs, pct }) => {
              const mine = applied === legs
              const isNext = next?.legs === legs
              const more = legs - counted
              return (
                <tr
                  key={legs}
                  data-legs={legs}
                  aria-current={mine ? 'true' : undefined}
                  className={cn('border-t border-border', mine && 'bg-boost/10 text-boost')}
                >
                  <th scope="row" className={cn('py-1.5 pl-1', mine ? 'font-bold' : 'font-medium')}>
                    {legs}
                    {mine && (fr ? ' · Votre pari' : ' · Your slip')}
                    {isNext && (
                      <span className="font-normal text-muted-foreground">
                        {fr ? ` · encore ${more}` : ` · ${more} more`}
                      </span>
                    )}
                  </th>
                  <td className="pr-1 text-right font-bold">+{pct}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </details>
  )
}
