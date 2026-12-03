'use client'

import { useState } from 'react'
import { Flame } from 'lucide-react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { MatchRow } from '@/components/sports/match-row'
import { SportIcon } from '@/components/sports/sport-icon'
import type { FeaturedTab } from '@/lib/data/featured'
import { cn } from '@/lib/utils'

export function FeaturedMatches({ tabs }: { tabs: FeaturedTab[] }) {
  const { t } = useI18n()
  const [activeId, setActiveId] = useState(tabs[0]?.sportId)
  const active = tabs.find((tab) => tab.sportId === activeId) ?? tabs[0]
  if (!active) return null

  return (
    <section aria-labelledby="featured-heading" className="overflow-hidden rounded-xl bg-surface ring-1 ring-primary/50">
      <header className="flex flex-col gap-2.5 bg-surface-2 px-3 py-2.5">
        <h2 id="featured-heading" className="flex items-center gap-2 text-sm font-extrabold">
          <Flame className="size-4 text-primary" aria-hidden="true" />
          {t('home.featuredMatches')}
        </h2>
        {tabs.length > 1 && (
          <div
            role="tablist"
            aria-label={t('home.featuredSports')}
            className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3"
          >
            {tabs.map((tab) => {
              const selected = tab.sportId === active.sportId
              return (
                <button
                  key={tab.sportId}
                  id={`featured-tab-${tab.sportId}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls="featured-panel"
                  onClick={() => setActiveId(tab.sportId)}
                  className={cn(
                    'flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors',
                    selected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  <SportIcon sportId={tab.sportId} size={14} />
                  {tab.name}
                </button>
              )
            })}
          </div>
        )}
      </header>
      <ul id="featured-panel" role="tabpanel" aria-labelledby={`featured-tab-${active.sportId}`}>
        {active.matches.map((f) => (
          <MatchRow
            key={f.match.id}
            match={f.match}
            hot={f.hot ? t('home.hot') : undefined}
            share={f.share}
            shareLabel={(pct, pick) => t('home.betShare', { pct, pick })}
          />
        ))}
      </ul>
      <p className="border-t border-border px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
        {t('home.featuredNote')}
      </p>
    </section>
  )
}
