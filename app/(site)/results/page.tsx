import type { Metadata } from 'next'
import { ResultsBrowser } from '@/components/results/results-browser'
import { StateSwitcher, pickState, type StatePageProps } from '@/components/v4/ui-states'
import { getResults, resultDays } from '@/lib/data/results'
import { SPORTS } from '@/lib/data/sports'
import { getT } from '@/lib/i18n/server'

export const metadata: Metadata = { title: 'Results' }

const STATES = [
  { id: 'list', label: 'Results', uc: 'SPT-009' },
  { id: 'empty', label: 'No results for day', uc: 'SPT-009' },
] as const

export default async function ResultsPage({ searchParams }: StatePageProps) {
  const [{ state: requested }, { t }] = await Promise.all([searchParams, getT()])
  const state = pickState(STATES, requested).id
  const now = Date.now()
  const all = getResults(now)
  const sports = [...new Set(all.map((r) => r.sport))].map((id) => ({
    id,
    name: SPORTS.find((s) => s.id === id)?.name ?? id,
  }))

  return (
    <div className="flex flex-col gap-4">
      <StateSwitcher states={STATES} current={state} basePath="/results" />
      <header className="flex flex-col gap-1">
        <h1 className="text-balance text-2xl font-black">{t('results.title')}</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('results.description')}</p>
      </header>
      <ResultsBrowser results={state === 'empty' ? [] : all} days={resultDays(now)} sports={sports} />
    </div>
  )
}
