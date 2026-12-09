'use client'

import { useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Search, Trophy, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface CompetitionItem {
  key: string
  league: string
  country: string
  count: number
  href: string
  active: boolean
}

export interface CompetitionPickerLabels {
  all: string
  title: string
  search: string
  popular: string
  byCountry: string
  noMatch: string
  none: string
  close: string
  clear: string
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Competition filter: bottom sheet on phone, side panel on desktop. */
export function CompetitionPicker({
  current,
  allHref,
  popular,
  competitions,
  labels,
}: {
  current?: string
  allHref: string
  popular: CompetitionItem[]
  competitions: CompetitionItem[]
  labels: CompetitionPickerLabels
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [term, setTerm] = useState('')
  const close = () => dialogRef.current?.close()

  const q = fold(term.trim())
  const hits = q ? competitions.filter((c) => fold(`${c.league} ${c.country}`).includes(q)) : competitions
  const countries = useMemo(() => {
    const grouped = Map.groupBy(hits, (c) => c.country || '—')
    return [...grouped]
      .map(([country, items]) => ({ country, items: items.toSorted((a, b) => b.count - a.count) }))
      .toSorted((a, b) => a.country.localeCompare(b.country))
  }, [hits])

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={cn(
          'flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl px-3 text-left text-sm font-bold ring-1 md:flex-none',
          current ? 'bg-surface-2 ring-primary' : 'bg-surface ring-border hover:ring-primary',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        )}
      >
        <Trophy aria-hidden="true" className={cn('size-4 shrink-0', current ? 'text-primary' : 'text-muted-foreground')} />
        <span className="min-w-0 flex-1 truncate">{current ?? labels.all}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
      {current && (
        <Link
          href={allHref}
          aria-label={labels.clear}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface ring-1 ring-border hover:ring-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X aria-hidden="true" className="size-4" />
        </Link>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        onClose={() => setTerm('')}
        className="fixed inset-x-0 bottom-0 top-auto m-0 hidden max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-2xl bg-surface p-0 text-foreground ring-1 ring-border backdrop:bg-background/75 open:flex md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:max-h-dvh md:w-[440px] md:rounded-none md:rounded-l-2xl"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border md:hidden" />
        <header className="flex shrink-0 flex-col gap-3 border-b border-border px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-black">
              {labels.title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 ring-1 ring-border hover:ring-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <label className="flex min-h-11 items-center gap-2 rounded-xl bg-background px-3 ring-1 ring-border focus-within:ring-primary">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="sr-only">{labels.search}</span>
            <input
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={labels.search}
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </label>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 pb-8 pt-4">
          {!q && (
            <Link
              href={allHref}
              onClick={close}
              aria-current={!current ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center rounded-xl px-3 text-sm font-bold',
                !current ? 'bg-primary text-primary-foreground' : 'bg-surface-2 hover:ring-1 hover:ring-primary',
              )}
            >
              {labels.all}
            </Link>
          )}

          {!q && popular.length > 0 && (
            <section aria-labelledby={`${titleId}-popular`} className="flex flex-col gap-2">
              <h3 id={`${titleId}-popular`} className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                {labels.popular}
              </h3>
              <ul className="flex flex-col overflow-hidden rounded-xl bg-surface-2">
                {popular.map((c) => (
                  <CompetitionRow key={c.key} item={c} onPick={close} showCountry />
                ))}
              </ul>
            </section>
          )}

          {countries.length > 0 ? (
            <section aria-labelledby={`${titleId}-countries`} className="flex flex-col gap-2">
              <h3 id={`${titleId}-countries`} className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                {labels.byCountry}
              </h3>
              <div className="flex flex-col gap-3">
                {countries.map(({ country, items }) => (
                  <div key={country} className="flex flex-col gap-1">
                    <p className="px-1 text-xs font-bold text-muted-foreground">{country}</p>
                    <ul className="flex flex-col overflow-hidden rounded-xl bg-surface-2">
                      {items.map((c) => (
                        <CompetitionRow key={c.key} item={c} onPick={close} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <p className="text-pretty rounded-xl bg-surface-2 p-4 text-center text-sm text-muted-foreground">
              {q ? labels.noMatch.replace('{q}', term.trim()) : labels.none}
            </p>
          )}
        </div>
      </dialog>
    </div>
  )
}

function CompetitionRow({ item, onPick, showCountry = false }: { item: CompetitionItem; onPick: () => void; showCountry?: boolean }) {
  return (
    <li className="border-b border-border last:border-b-0">
      <Link
        href={item.href}
        onClick={onPick}
        aria-current={item.active ? 'page' : undefined}
        className={cn(
          'flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-surface',
          item.active && 'text-primary',
        )}
      >
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-bold">{item.league}</span>
          {showCountry && item.country && <span className="truncate text-xs text-muted-foreground">{item.country}</span>}
        </span>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">{item.count}</span>
      </Link>
    </li>
  )
}
