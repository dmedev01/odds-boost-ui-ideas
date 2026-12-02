import type { Metadata } from 'next'
import { GuideCard } from '@/components/how-to/guide-card'
import { GUIDES } from '@/lib/data/guides'
import { getT } from '@/lib/i18n/server'

export const metadata: Metadata = { title: 'How to bet' }

export default async function HowToPage({ searchParams }: { searchParams: Promise<{ guide?: string }> }) {
  const [{ guide }, { t, locale }] = await Promise.all([searchParams, getT()])

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-balance text-2xl font-black">{t('howto.title')}</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('howto.description')}</p>
      </header>
      <ul className="flex flex-col gap-2">
        {GUIDES.map((g) => (
          <li key={g.id}>
            <GuideCard guide={g} copy={g.copy[locale]} open={g.id === guide} />
          </li>
        ))}
      </ul>
    </div>
  )
}
