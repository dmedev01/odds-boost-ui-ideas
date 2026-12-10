import Link from 'next/link'
import { ChevronRight, Plane } from 'lucide-react'
import { BannerFrame } from '@/components/home/banner-frame'
import { TitleTile } from '@/components/virtuals/title-tile'
import { VIRTUAL_TITLES, getTitle, titleHref } from '@/lib/data/virtuals'
import type { DictKey } from '@/lib/i18n/dictionaries'

type T = (key: DictKey, vars?: Record<string, string | number>) => string

/** Lead slide for the home slider: the featured game, in the same frame as the other banners. */
export function featuredGameSlide(t: T) {
  const aviator = getTitle('spribe', 'aviator')
  if (!aviator?.available) return undefined
  return {
    id: 'featured-game',
    title: aviator.name,
    photoSide: 'left' as const,
    content: (
      <BannerFrame
        href={titleHref(aviator)}
        photo={{ mobile: aviator.image, desktop: aviator.image, kb: 60 }}
        photoSide="left"
        first
        eyebrow={
          <>
            <Plane className="size-3 shrink-0" aria-hidden="true" />
            {t('vhome.featured')}
          </>
        }
        headline={aviator.name}
        detail={t('vhome.aviatorPitch')}
        cta={t('vhome.play')}
      />
    ),
  }
}

export function PopularGames({ guest, t }: { guest: boolean; t: T }) {
  const games = VIRTUAL_TITLES.filter((v) => v.available).slice(0, 8)
  return (
    <section aria-labelledby="popular-games" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="popular-games" className="text-lg font-black">{t('vhome.games')}</h2>
        <Link href="/virtuals" className="flex shrink-0 items-center text-sm font-bold text-primary">
          {t('vhome.allGames')} <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className="no-scrollbar -mx-3 flex snap-x gap-3 overflow-x-auto px-3 lg:mx-0 lg:px-0">
        {games.map((g) => (
          <li key={`${g.provider}/${g.slug}`} className="w-36 shrink-0 snap-start md:w-44">
            <TitleTile title={g} guest={guest} />
          </li>
        ))}
      </ul>
    </section>
  )
}
