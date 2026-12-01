'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Search } from 'lucide-react'
import { ProviderMark, TitleTile } from '@/components/virtuals/title-tile'
import { VIRTUAL_PROVIDERS, VIRTUAL_TITLES, VIRTUAL_TYPES, type VirtualType } from '@/lib/data/virtuals'
import { cn } from '@/lib/utils'

interface Props {
  guest: boolean
  initialType: VirtualType | null
  initialProvider: string | null
  initialQuery: string
}

export function VirtualsLobby({ guest, initialType, initialProvider, initialQuery }: Props) {
  const [type, setType] = useState<VirtualType | null>(initialType)
  const [provider, setProvider] = useState<string | null>(initialProvider)
  const [query, setQuery] = useState(initialQuery)

  useEffect(() => {
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (provider) params.set('provider', provider)
    if (query.trim()) params.set('q', query.trim())
    const search = params.toString()
    window.history.replaceState(window.history.state, '', search ? `/virtuals?${search}` : '/virtuals')
  }, [type, provider, query])

  const q = query.trim().toLowerCase()
  const matching = useMemo(
    () =>
      VIRTUAL_TITLES.filter((t) => {
        if (type && t.type !== type) return false
        if (!q) return true
        const providerName = VIRTUAL_PROVIDERS.find((p) => p.slug === t.provider)?.name ?? ''
        return t.name.toLowerCase().includes(q) || providerName.toLowerCase().includes(q)
      }),
    [type, q],
  )

  const sections = VIRTUAL_PROVIDERS.filter((p) => !provider || p.slug === provider)
    .map((p) => ({ provider: p, titles: matching.filter((t) => t.provider === p.slug) }))
    .filter((s) => s.titles.length > 0)

  const typeChips = [{ id: null, label: 'All' }, ...VIRTUAL_TYPES] as { id: VirtualType | null; label: string }[]

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
      <aside aria-label="Filter games" className="hidden w-44 shrink-0 flex-col gap-4 rounded-xl bg-surface p-3 lg:sticky lg:top-[116px] lg:flex">
        <FilterList
          heading="Providers"
          items={[
            { id: null, label: 'All', count: VIRTUAL_TITLES.length },
            ...VIRTUAL_PROVIDERS.map((p) => ({ id: p.slug, label: p.name, count: VIRTUAL_TITLES.filter((t) => t.provider === p.slug).length })),
          ]}
          current={provider}
          onSelect={setProvider}
        />
        <FilterList heading="Type" items={typeChips} current={type} onSelect={(id) => setType(id as VirtualType | null)} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <label className="flex items-center gap-2 rounded-xl bg-surface px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search games or providers</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games or providers"
            className="h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
          />
        </label>

        <div role="group" aria-label="Game type" className="flex gap-2 lg:hidden">
          {typeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-pressed={type === chip.id}
              onClick={() => setType(chip.id)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition-colors',
                type === chip.id ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface ring-border hover:ring-primary',
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {sections.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl bg-surface p-6 text-center">
            <p className="font-extrabold">No games match</p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setType(null)
                setProvider(null)
              }}
              className="text-sm font-extrabold text-primary hover:underline"
            >
              Show all games
            </button>
          </div>
        ) : (
          sections.map(({ provider: p, titles }) => {
            const total = VIRTUAL_TITLES.filter((t) => t.provider === p.slug).length
            return (
              <section key={p.slug} aria-labelledby={`prov-${p.slug}`} className="flex flex-col gap-2.5">
                <header className="flex items-center gap-2.5">
                  <ProviderMark initials={p.initials} />
                  <h2 id={`prov-${p.slug}`} className="text-base font-black">
                    {p.name}
                  </h2>
                  <span className="text-xs font-bold text-muted-foreground">
                    {titles.length} game{titles.length === 1 ? '' : 's'}
                  </span>
                  {total > 1 && (
                    <Link href={`/virtuals/${p.slug}`} className="ml-auto flex items-center text-sm font-extrabold text-primary hover:underline">
                      See all
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </header>
                <ul className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-2.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 2xl:grid-cols-5">
                  {titles.map((t) => (
                    <li key={t.slug} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
                      <TitleTile title={t} guest={guest} className="h-full" />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}

function FilterList({
  heading,
  items,
  current,
  onSelect,
}: {
  heading: string
  items: { id: string | null; label: string; count?: number }[]
  current: string | null
  onSelect: (id: string | null) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="px-2 text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">{heading}</h2>
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          aria-pressed={current === item.id}
          onClick={() => onSelect(item.id)}
          className={cn(
            'flex items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm font-bold transition-colors',
            current === item.id ? 'bg-primary/15 text-primary' : 'hover:bg-surface-2',
          )}
        >
          {item.label}
          {item.count !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{item.count}</span>}
        </button>
      ))}
    </div>
  )
}
