'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { useI18n } from '@/components/i18n/i18n-provider'
import {
  ACCA_BOOST_MAX_LEGS,
  ACCA_BOOST_MAX_PCT,
  ACCA_BOOST_MAX_STAKE,
  ACCA_BOOST_MIN_LEGS,
  ACCA_BOOST_MIN_ODDS,
  ACCA_BOOST_MIN_STAKE,
  ACCA_BOOST_TIERS,
  type AccaBoost,
} from '@/lib/data/sports'
import { formatMoney, formatOdds } from '@/lib/format'
import { cn } from '@/lib/utils'

const RUNGS = Array.from({ length: ACCA_BOOST_MAX_LEGS }, (_, i) => ({
  legs: i + 1,
  pct: ACCA_BOOST_TIERS.find((t) => t.legs === i + 1)?.pct,
}))

const EDGE = '1.25rem'

function picks(n: number, fr: boolean) {
  return fr ? `${n} sélection${n > 1 ? 's' : ''}` : `${n} ${n === 1 ? 'pick' : 'picks'}`
}

export function BoostLadder({ boost, extraWin }: { boost: AccaBoost; extraWin: number }) {
  const { t, locale } = useI18n()
  const fr = locale === 'fr'
  const { state, counted, lowOdds, next, pct, tierPct } = boost
  const paying = state === 'active' || state === 'max'
  const warn = state === 'over' || state === 'stake'

  const title = paying
    ? fr ? `Boost +${pct}% débloqué` : `Boost +${pct}% unlocked`
    : state === 'stake'
      ? fr ? `Boost +${tierPct}% en attente` : `Boost +${tierPct}% on hold`
      : state === 'over'
        ? fr ? 'Pas de boost' : 'No boost'
        : t('boosts.acca')

  const need = next ? next.legs - counted : 0
  const hint =
    state === 'over'
      ? fr
        ? `Le boost s’applique de ${ACCA_BOOST_MIN_LEGS} à ${ACCA_BOOST_MAX_LEGS} sélections. Retirez-en ${counted - ACCA_BOOST_MAX_LEGS} pour +${ACCA_BOOST_MAX_PCT}%.`
        : `The boost pays on ${ACCA_BOOST_MIN_LEGS} to ${ACCA_BOOST_MAX_LEGS} picks. Remove ${picks(counted - ACCA_BOOST_MAX_LEGS, false)} to get +${ACCA_BOOST_MAX_PCT}%.`
      : state === 'stake'
        ? t('boosts.ruleStake', { min: formatMoney(ACCA_BOOST_MIN_STAKE), max: formatMoney(ACCA_BOOST_MAX_STAKE) })
        : state === 'max'
          ? fr ? 'Palier maximum. Une sélection de plus annule le boost.' : 'Top step. One more pick removes the boost.'
          : next
            ? state === 'build'
              ? fr
                ? `Ajoutez ${picks(need, true)} (cote ${formatOdds(ACCA_BOOST_MIN_ODDS)}+) pour +${next.pct}%.`
                : `Add ${picks(need, false)} at odds ${formatOdds(ACCA_BOOST_MIN_ODDS)}+ to get +${next.pct}%.`
              : fr
                ? `Encore ${picks(need, true)} pour +${next.pct}%.`
                : `Add ${picks(need, false)} more to get +${next.pct}%.`
            : null

  // Center the step that matters right now so it stays visible however narrow the slip is.
  const focusLegs = paying || state === 'stake' ? counted : state === 'over' ? ACCA_BOOST_MAX_LEGS : ACCA_BOOST_MIN_LEGS
  const strip = useRef<HTMLOListElement>(null)
  const placed = useRef(false)
  const [fade, setFade] = useState({ start: false, end: false })

  useEffect(() => {
    const el = strip.current
    const rung = el?.querySelector<HTMLElement>(`[data-legs="${focusLegs}"]`)
    if (!el || !rung) return
    const smooth = placed.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: rung.offsetLeft - (el.clientWidth - rung.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' })
    placed.current = true
  }, [focusLegs])

  // Fade only the edges that hide more steps, so players can tell the ladder scrolls.
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const update = () => {
      const start = el.scrollLeft > 2
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
      setFade((f) => (f.start === start && f.end === end ? f : { start, end }))
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      resize.disconnect()
    }
  }, [])

  const mask = `linear-gradient(to right, ${fade.start ? 'transparent' : 'black'}, black ${EDGE}, black calc(100% - ${EDGE}), ${fade.end ? 'transparent' : 'black'})`

  return (
    <section
      aria-label={t('boosts.acca')}
      className={cn(
        'flex min-w-0 flex-col gap-2 rounded-lg p-3',
        warn ? 'bg-surface-2 ring-1 ring-destructive/50' : 'bg-boost/10',
      )}
    >
      <div aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <p className={cn('text-sm font-extrabold', warn ? 'text-foreground' : 'text-boost')}>{title}</p>
        {paying && (
          <p className="text-sm font-extrabold tabular-nums text-success">
            +{formatMoney(extraWin)}{' '}
            <span className="text-xs font-bold text-muted-foreground">{fr ? 'de gain en plus' : 'extra win'}</span>
          </p>
        )}
      </div>

      <ol
        ref={strip}
        tabIndex={0}
        aria-label={
          fr
            ? `${picks(counted, true)} admissible${counted > 1 ? 's' : ''}. Boost de ${ACCA_BOOST_MIN_LEGS} à ${ACCA_BOOST_MAX_LEGS} sélections.`
            : `${picks(counted, false)} counted. The boost pays on ${ACCA_BOOST_MIN_LEGS} to ${ACCA_BOOST_MAX_LEGS} picks.`
        }
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="relative flex gap-1 overflow-x-auto overscroll-x-contain rounded-md py-0.5 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:pb-1.5 pointer-fine:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden pointer-fine:[&::-webkit-scrollbar]:block"
      >
        {RUNGS.map(({ legs, pct: rungPct }) => {
          const filled = legs <= counted
          const mine = paying && legs === counted
          const isNext = !warn && next?.legs === legs
          return (
            <li
              key={legs}
              data-legs={legs}
              aria-current={mine ? 'step' : undefined}
              className={cn('flex shrink-0 flex-col items-center gap-1', rungPct ? 'min-w-10 flex-1' : 'w-6')}
            >
              <span
                className={cn(
                  'flex h-4 items-center rounded-full px-1 text-[11px] font-extrabold leading-none tabular-nums',
                  !rungPct && 'invisible',
                  mine
                    ? 'bg-boost text-boost-foreground'
                    : filled && !warn
                      ? 'text-boost'
                      : isNext
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                )}
              >
                {rungPct ? `+${rungPct}%` : '0'}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'w-full rounded-sm transition-colors',
                  rungPct ? 'h-3' : 'h-2',
                  filled ? (warn ? 'bg-muted-foreground/60' : 'bg-boost') : isNext ? 'bg-boost/30' : 'bg-background',
                )}
              />
              <span
                className={cn(
                  'text-[11px] font-bold leading-none tabular-nums',
                  mine ? 'text-boost' : 'text-muted-foreground',
                )}
              >
                {legs}
                <span className="sr-only">{fr ? ' sélections' : ' picks'}</span>
              </span>
            </li>
          )
        })}
      </ol>

      {hint && (
        <p className={cn('flex gap-1.5 text-xs leading-relaxed', warn ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
          {warn && <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden="true" />}
          {hint}
        </p>
      )}

      {lowOdds > 0 && (
        <p className="flex gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {fr
            ? `${picks(lowOdds, true)} sous la cote ${formatOdds(ACCA_BOOST_MIN_ODDS)} ${lowOdds > 1 ? 'ne comptent' : 'ne compte'} pas.`
            : `${picks(lowOdds, false)} under odds ${formatOdds(ACCA_BOOST_MIN_ODDS)} ${lowOdds > 1 ? "don't" : "doesn't"} count.`}
        </p>
      )}
    </section>
  )
}
