import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Clock, Plane } from 'lucide-react'
import { TitleTile } from '@/components/virtuals/title-tile'
import { VIRTUAL_TITLES, getTitle, titleHref } from '@/lib/data/virtuals'
import type { DictKey } from '@/lib/i18n/dictionaries'
import { cn } from '@/lib/utils'
import { RoundCountdown } from './round-countdown'

type T = (key: DictKey, vars?: Record<string, string | number>) => string

// Sample results until the provider feed is wired in.
const AVIATOR_LAST_ROUNDS = [1.12, 4.1, 2.35, 1.0, 12.48, 1.87, 3.02, 1.45, 6.7, 1.21]

const ROUND_CYCLES: { slug: string; everySec: number }[] = [
  { slug: 'virtual-league', everySec: 180 },
  { slug: 'swift-league', everySec: 120 },
  { slug: 'euro-world-cup', everySec: 240 },
]

function multiplierClass(x: number) {
  if (x >= 10) return 'bg-primary text-primary-foreground'
  if (x >= 2) return 'bg-brand text-foreground'
  return 'bg-surface-2 text-muted-foreground'
}

function FeaturedGame({ guest, t }: { guest: boolean; t: T }) {
  const aviator = getTitle('spribe', 'aviator')
  if (!aviator) return null
  return (
    <section aria-labelledby="featured-game" className="overflow-hidden rounded-2xl bg-surface ring-1 ring-border md:grid md:grid-cols-2">
      <div className="relative aspect-[16/9] md:aspect-auto md:min-h-64">
        <Image src={aviator.image} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-primary">
            <Plane className="size-4" aria-hidden="true" />
            {t('vhome.featured')}
          </span>
          <h2 id="featured-game" className="text-2xl font-black md:text-3xl">{aviator.name}</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">{t('vhome.aviatorPitch')}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-bold text-muted-foreground">{t('vhome.lastRounds')}</h3>
          <ul className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {AVIATOR_LAST_ROUNDS.map((x, i) => (
              <li key={i} className={cn('shrink-0 rounded-md px-2 py-1 text-xs font-extrabold tabular-nums', multiplierClass(x))}>
                {`${x.toFixed(2)}x`}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <Link
            href={titleHref(aviator)}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-primary px-6 font-extrabold text-primary-foreground"
          >
            {t('vhome.play')}
          </Link>
          {guest && aviator.hasDemo && (
            <Link
              href={titleHref(aviator, true)}
              className="flex h-12 items-center justify-center rounded-xl border border-border px-5 font-bold"
            >
              {t('vhome.demo')}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

function NextRounds({ t }: { t: T }) {
  const rounds = ROUND_CYCLES.flatMap((c) => {
    const title = VIRTUAL_TITLES.find((v) => v.slug === c.slug && v.available)
    return title ? [{ title, everySec: c.everySec }] : []
  })
  if (rounds.length === 0) return null
  return (
    <section aria-labelledby="next-rounds" className="flex flex-col gap-3">
      <h2 id="next-rounds" className="text-lg font-black">{t('vhome.nextRounds')}</h2>
      <ul className="grid gap-2 md:grid-cols-3">
        {rounds.map(({ title, everySec }) => (
          <li key={title.slug} className="flex items-center gap-3 rounded-xl bg-surface p-2.5 ring-1 ring-border">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg">
              <Image src={title.image} alt="" fill sizes="56px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-extrabold">{title.name}</span>
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                {t('vhome.startsIn')} <RoundCountdown everySec={everySec} />
              </span>
              <span className="text-xs text-muted-foreground">{t('vhome.everyMin', { n: everySec / 60 })}</span>
            </div>
            <Link
              href={titleHref(title)}
              className="flex h-10 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-extrabold text-primary-foreground"
            >
              {t('vhome.bet')}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PopularGames({ guest, t }: { guest: boolean; t: T }) {
  const games = VIRTUAL_TITLES.filter((v) => v.available).slice(0, 8)
  return (
    <section aria-labelledby="popular-games" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="popular-games" className="text-lg font-black">{t('vhome.games')}</h2>
        <Link href="/virtuals" className="flex shrink-0 items-center text-sm font-bold text-primary">
          {t('vhome.allGames')} <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {games.map((g) => (
          <TitleTile key={`${g.provider}/${g.slug}`} title={g} guest={guest} />
        ))}
      </div>
    </section>
  )
}

export function VirtualsHome({ guest, t }: { guest: boolean; t: T }) {
  return (
    <>
      <FeaturedGame guest={guest} t={t} />
      <NextRounds t={t} />
      <PopularGames guest={guest} t={t} />
    </>
  )
}
