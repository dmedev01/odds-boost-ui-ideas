'use client'

import { useId, useRef, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { ChevronDown, ChevronRight, Search, Trophy, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TournamentIcon } from '@/components/sports/tournament-icon'
import type { Category, Tournament } from '@/lib/sports-catalog'

export interface CompetitionPickerLabels {
  all: string
  title: string
  search: string
  popular: string
  topCountries: string
  byCountry: string
  noMatch: string
  none: string
  close: string
  clear: string
  outright: string
  loading: string
  loadError: string
  retry: string
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const fetchJson = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

const REFRESH_MS = 60_000

/** Competition filter: bottom sheet on phone, side panel on desktop. Countries load on open, competitions per country. */
export function CompetitionPicker({
  sport,
  current,
  activeKey,
  allHref,
  pickBase,
  popular,
  labels,
}: {
  sport: string
  current?: string
  activeKey?: string
  allHref: string
  /** /sports URL for the current sport and search, without competition or day filters. */
  pickBase: string
  popular: Tournament[]
  labels: CompetitionPickerLabels
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const close = () => dialogRef.current?.close()

  const categories = useSWR<Category[]>(open ? `/api/sports/categories?sport=${encodeURIComponent(sport)}` : null, fetchJson, {
    refreshInterval: open ? REFRESH_MS : 0,
  })

  const hrefFor = (t: Tournament) => {
    const url = new URL(pickBase, 'https://wandabet.local')
    url.searchParams.set('league', t.name)
    url.searchParams.set('country', t.country)
    return `${url.pathname}${url.search}`
  }
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const q = fold(term.trim())
  const rows = (categories.data ?? []).filter((c) => c.count > 0 && (!q || fold(c.name).includes(q)))
  const top = q ? [] : rows.filter((c) => c.group === 'TopCountry')
  const visiblePopular = popular.filter((p) => p.count > 0)

  const renderCountry = (c: Category) => (
    <CountryRow
      key={c.id}
      category={c}
      open={expanded.has(c.id)}
      onToggle={() => toggle(c.id)}
      hrefFor={hrefFor}
      activeKey={activeKey}
      onPick={close}
      labels={labels}
      sportId={sport}
    />
  )

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true)
          dialogRef.current?.showModal()
        }}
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
        onClose={() => {
          setOpen(false)
          setTerm('')
        }}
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

          {!q && visiblePopular.length > 0 && (
            <Section id={`${titleId}-popular`} title={labels.popular}>
              <ul className="flex flex-col overflow-hidden rounded-xl bg-surface-2">
                {visiblePopular.map((t) => (
                  <TournamentRow key={t.id} item={t} href={hrefFor(t)} active={t.id === activeKey} onPick={close} labels={labels} sportId={sport} showCountry />
                ))}
              </ul>
            </Section>
          )}

          {categories.error ? (
            <StatusRow>
              {labels.loadError}{' '}
              <button type="button" onClick={() => categories.mutate()} className="font-bold text-primary hover:underline">
                {labels.retry}
              </button>
            </StatusRow>
          ) : !categories.data ? (
            <StatusRow live>{labels.loading}</StatusRow>
          ) : rows.length === 0 ? (
            <StatusRow>{q ? labels.noMatch.replace('{q}', term.trim()) : labels.none}</StatusRow>
          ) : (
            <>
              {top.length > 0 && (
                <Section id={`${titleId}-top`} title={labels.topCountries}>
                  <ul className="flex flex-col overflow-hidden rounded-xl bg-surface-2">{top.map(renderCountry)}</ul>
                </Section>
              )}
              <Section id={`${titleId}-countries`} title={labels.byCountry}>
                <ul className="flex flex-col overflow-hidden rounded-xl bg-surface-2">{rows.map(renderCountry)}</ul>
              </Section>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  )
}

function StatusRow({ children, live = false }: { children: React.ReactNode; live?: boolean }) {
  return (
    <p aria-live={live ? 'polite' : undefined} className="text-pretty rounded-xl bg-surface-2 p-4 text-center text-sm text-muted-foreground">
      {children}
    </p>
  )
}

function CountryRow({
  category,
  open,
  onToggle,
  hrefFor,
  activeKey,
  onPick,
  labels,
  sportId,
}: {
  sportId: string
  category: Category
  open: boolean
  onToggle: () => void
  hrefFor: (t: Tournament) => string
  activeKey?: string
  onPick: () => void
  labels: CompetitionPickerLabels
}) {
  const panelId = useId()
  const tournaments = useSWR<Tournament[]>(
    open ? `/api/sports/tournaments?category=${encodeURIComponent(category.id)}` : null,
    fetchJson,
    { refreshInterval: open ? REFRESH_MS : 0 },
  )
  const items = (tournaments.data ?? []).filter((t) => t.count > 0)

  return (
    <li className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <ChevronRight aria-hidden="true" className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-90')} />
        <span className="min-w-0 flex-1 truncate font-bold">{category.name}</span>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">{category.count}</span>
      </button>
      {open && (
        <div id={panelId} className="border-t border-border bg-background/40">
          {tournaments.error ? (
            <p className="px-10 py-3 text-sm text-muted-foreground">
              {labels.loadError}{' '}
              <button type="button" onClick={() => tournaments.mutate()} className="font-bold text-primary hover:underline">
                {labels.retry}
              </button>
            </p>
          ) : !tournaments.data ? (
            <p aria-live="polite" className="px-10 py-3 text-sm text-muted-foreground">
              {labels.loading}
            </p>
          ) : (
            <ul className="flex flex-col">
              {items.map((t) => (
                <TournamentRow key={t.id} item={t} href={hrefFor(t)} active={t.id === activeKey} onPick={onPick} labels={labels} sportId={sportId} indent />
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}

function TournamentRow({
  item,
  href,
  active,
  onPick,
  labels,
  showCountry = false,
  indent = false,
  sportId,
}: {
  sportId: string
  item: Tournament
  href: string
  active: boolean
  onPick: () => void
  labels: CompetitionPickerLabels
  showCountry?: boolean
  indent?: boolean
}) {
  return (
    <li className="border-b border-border last:border-b-0">
      <Link
        href={href}
        onClick={onPick}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex min-h-11 items-center justify-between gap-3 py-2 pr-3 text-sm hover:bg-surface',
          indent ? 'pl-10' : 'pl-3',
          active && 'text-primary',
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
        <TournamentIcon
          name={item.name}
          country={item.country}
          sportId={sportId}
          size={18}
          className={active ? 'text-primary' : 'text-muted-foreground'}
        />
        <span className="flex min-w-0 flex-col">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate font-bold">{item.name}</span>
            {item.isOutright && (
              <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground ring-1 ring-border">
                {labels.outright}
              </span>
            )}
          </span>
          {showCountry && item.country && <span className="truncate text-xs text-muted-foreground">{item.country}</span>}
        </span>
        </span>
        <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">{item.count}</span>
      </Link>
    </li>
  )
}
