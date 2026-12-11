'use client'

import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import type { LeagueMatch, LeagueQuestion } from '@/lib/data/prediction-league'
import { cn } from '@/lib/utils'
import { LeagueSignInCard } from './league-sign-in'

export function LeaguePredict({ matches, signedIn }: { matches: LeagueMatch[]; signedIn: boolean }) {
  const [picks, setPicks] = useState<Record<string, string>>(() =>
    signedIn
      ? Object.fromEntries(matches.flatMap((m) => m.questions.flatMap((q) => (q.answer ? [[q.id, q.answer]] : []))))
      : {},
  )
  const [askLogin, setAskLogin] = useState(false)

  const pick = (questionId: string, value: string) => {
    if (!signedIn) {
      setAskLogin(true)
      return
    }
    setPicks((p) => ({ ...p, [questionId]: value }))
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
        {signedIn
          ? "Tap an answer to save it. You can change it until kickoff. No stake and no odds: it's free to play."
          : "Here are today's questions. Log in to answer them. No stake and no odds: it's free to play."}
      </p>
      {!signedIn && askLogin && (
        <div aria-live="polite">
          <LeagueSignInCard title="Log in to save your answer" body="Your answers and points are kept on your account. It's free to play." />
        </div>
      )}
      {matches.map((match) => (
        <section
          key={match.id}
          aria-labelledby={`match-${match.id}`}
          className={cn('flex flex-col gap-3 rounded-xl bg-surface p-4', match.closed && 'opacity-80')}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              <h2 id={`match-${match.id}`} className="text-base font-extrabold leading-snug">
                {match.home} vs {match.away}
              </h2>
              <span className="text-xs font-semibold text-muted-foreground">
                {match.league} · {match.closed ? `Kicked off ${match.kickoff}` : `Closes at kickoff ${match.kickoff}`}
              </span>
            </div>
            {match.closed && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-extrabold text-muted-foreground">
                <Lock className="size-3" aria-hidden="true" /> Closed
              </span>
            )}
          </div>

          {match.questions.map((q) =>
            match.closed ? (
              <div key={q.id} className="flex items-center justify-between gap-3 border-t border-border pt-3 text-sm">
                <span className="font-bold">{q.title}</span>
                {signedIn && <span className="text-muted-foreground">Your answer: {picks[q.id] ?? 'none'}</span>}
              </div>
            ) : (
              <Question key={q.id} question={q} pick={picks[q.id]} onPick={(v) => pick(q.id, v)} />
            ),
          )}
        </section>
      ))}
    </div>
  )
}

function Question({ question, pick, onPick }: { question: LeagueQuestion; pick?: string; onPick: (value: string) => void }) {
  const cols = question.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <fieldset className="flex flex-col gap-2 border-t border-border pt-3">
      <legend className="sr-only">{question.title}</legend>
      <div aria-hidden="true" className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{question.title}</span>
        <span className="text-xs font-extrabold text-primary">+{question.points} pts</span>
      </div>
      <div className={cn('grid gap-2', cols)}>
        {question.options.map((option) => {
          const selected = pick === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onPick(option)}
              className={cn(
                'h-11 rounded-lg text-sm font-extrabold ring-1 focus-visible:outline-2 focus-visible:outline-ring',
                selected ? 'bg-primary/15 text-foreground ring-primary' : 'bg-surface-2 ring-transparent hover:ring-border',
              )}
            >
              {option}
            </button>
          )
        })}
      </div>
      <p aria-live="polite" className="min-h-4 text-xs font-bold text-success">
        {pick && (
          <span className="flex items-center gap-1">
            <Check className="size-3.5" aria-hidden="true" /> Saved
          </span>
        )}
      </p>
    </fieldset>
  )
}
