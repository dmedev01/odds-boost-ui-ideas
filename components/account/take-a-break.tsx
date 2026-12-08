'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

export type BreakLang = 'en' | 'fr'
export type ReasonId = 'personal' | 'financial' | 'time' | 'other'

const MAX_OTHER = 500

const COPY = {
  en: {
    title: 'Take a break',
    description: 'You will be logged out and unable to log in, deposit or bet for the chosen period.',
    period: 'Period',
    periods: ['24 hours', '7 days', '30 days', '6 months', 'Permanent'],
    reason: 'Reason',
    reasonHint: 'Your feedback helps us improve. Choose the main reason for your decision.',
    reasons: { personal: 'Personal reasons', financial: 'Financial control', time: 'Time management', other: 'Other' },
    otherLabel: 'Your reason',
    otherPlaceholder: 'Tell us more about your reason',
    otherError: 'Write your reason, or choose another option.',
    periodError: 'Choose how long your break lasts.',
    reasonError: 'Choose the main reason for your break.',
    continue: 'Continue',
  },
  fr: {
    title: 'Faire une pause',
    description: 'Vous serez déconnecté et ne pourrez plus vous connecter, déposer ni parier pendant la période choisie.',
    period: 'Durée',
    periods: ['24 heures', '7 jours', '30 jours', '6 mois', 'Définitive'],
    reason: 'Raison',
    reasonHint: 'Votre avis nous aide à nous améliorer. Choisissez la raison principale de votre décision.',
    reasons: { personal: 'Raisons personnelles', financial: 'Contrôle financier', time: 'Gestion du temps', other: 'Autre' },
    otherLabel: 'Votre raison',
    otherPlaceholder: 'Dites-nous en plus sur votre raison',
    otherError: 'Écrivez votre raison, ou choisissez une autre option.',
    periodError: 'Choisissez la durée de votre pause.',
    reasonError: 'Choisissez la raison principale de votre pause.',
    continue: 'Continuer',
  },
} as const

const REASON_IDS: ReasonId[] = ['personal', 'financial', 'time', 'other']

export function TakeABreak({
  lang = 'en',
  initialPeriod = null,
  initialReason = null,
  initialOther = '',
  showErrors = false,
}: {
  lang?: BreakLang
  initialPeriod?: number | null
  initialReason?: ReasonId | null
  initialOther?: string
  showErrors?: boolean
}) {
  const c = COPY[lang]
  const id = useId()
  const [period, setPeriod] = useState<number | null>(initialPeriod)
  const [reason, setReason] = useState<ReasonId | null>(initialReason)
  const [other, setOther] = useState(initialOther)
  const [submitted, setSubmitted] = useState(showErrors)

  const periodError = submitted && period === null ? c.periodError : null
  const reasonError = submitted && reason === null ? c.reasonError : null
  const otherError = submitted && reason === 'other' && !other.trim() ? c.otherError : null

  const onContinue = () => {
    setSubmitted(true)
    if (period === null || reason === null || (reason === 'other' && !other.trim())) {
      const firstInvalid = period === null ? `${id}-period` : reason === null ? `${id}-reason` : `${id}-other`
      document.getElementById(firstInvalid)?.focus()
    }
  }

  return (
    <section lang={lang} aria-labelledby={`${id}-title`} className="flex flex-col gap-5 rounded-xl bg-surface p-4 md:p-5">
      <header className="flex flex-col gap-1">
        <h2 id={`${id}-title`} className="text-lg font-black">
          {c.title}
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{c.description}</p>
      </header>

      <fieldset aria-describedby={periodError ? `${id}-period-err` : undefined} className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-bold">{c.period}</legend>
        <div id={`${id}-period`} tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
          {c.periods.map((p, i) => (
            <label
              key={p}
              className="cursor-pointer rounded-full bg-surface-2 px-3 py-2 text-xs font-extrabold ring-1 ring-border has-[:checked]:bg-brand has-[:checked]:ring-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
            >
              <input type="radio" name={`${id}-period`} className="sr-only" checked={period === i} onChange={() => setPeriod(i)} />
              {p}
            </label>
          ))}
        </div>
        {periodError && (
          <p id={`${id}-period-err`} className="text-xs font-semibold text-destructive">
            {periodError}
          </p>
        )}
      </fieldset>

      <fieldset aria-describedby={`${id}-reason-hint${reasonError ? ` ${id}-reason-err` : ''}`} className="flex flex-col gap-2">
        <legend className="text-sm font-bold">{c.reason}</legend>
        <p id={`${id}-reason-hint`} className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {c.reasonHint}
        </p>
        <div id={`${id}-reason`} tabIndex={-1} className="mt-1 grid gap-2 outline-none sm:grid-cols-2">
          {REASON_IDS.map((r) => (
            <label
              key={r}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg bg-surface-2 px-3 py-2.5 text-sm font-bold ring-1 ring-border has-[:checked]:bg-brand has-[:checked]:ring-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary',
                reasonError && 'ring-destructive',
              )}
            >
              <input
                type="radio"
                name={`${id}-reason`}
                className="size-4 shrink-0 accent-primary"
                checked={reason === r}
                onChange={() => setReason(r)}
              />
              {c.reasons[r]}
            </label>
          ))}
        </div>
        {reasonError && (
          <p id={`${id}-reason-err`} className="text-xs font-semibold text-destructive">
            {reasonError}
          </p>
        )}

        {reason === 'other' && (
          <div className="mt-1 flex flex-col gap-1.5">
            <label htmlFor={`${id}-other`} className="text-sm font-bold">
              {c.otherLabel}
            </label>
            <textarea
              id={`${id}-other`}
              rows={3}
              maxLength={MAX_OTHER}
              value={other}
              onChange={(e) => setOther(e.target.value)}
              placeholder={c.otherPlaceholder}
              aria-invalid={otherError ? true : undefined}
              aria-describedby={`${id}-other-meta`}
              className={cn(
                'min-h-24 resize-y rounded-lg bg-surface-2 px-3 py-2.5 text-sm leading-relaxed ring-1 ring-border outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary',
                otherError && 'ring-2 ring-destructive focus:ring-destructive',
              )}
            />
            <div id={`${id}-other-meta`} className="flex items-start justify-between gap-3 text-xs">
              <span className={cn('font-semibold', otherError ? 'text-destructive' : 'sr-only')}>{otherError}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {other.length}/{MAX_OTHER}
              </span>
            </div>
          </div>
        )}
      </fieldset>

      <button
        type="button"
        onClick={onContinue}
        className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-4 text-sm font-extrabold text-primary-foreground hover:bg-primary/90 sm:w-fit sm:min-w-48"
      >
        {c.continue}
      </button>
    </section>
  )
}
