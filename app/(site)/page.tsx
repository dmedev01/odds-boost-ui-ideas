import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { BannerCarousel } from '@/components/home/banner-carousel'
import { BoostBanner } from '@/components/home/boost-banner'
import { HomeTiles, LeagueChips } from '@/components/home/home-tiles'
import { PopularGames, featuredGameSlide } from '@/components/home/virtuals-home'
import { getFocus } from '@/lib/focus'
import { getSession } from '@/lib/session'
import { bannersFor } from '@/lib/data/banners'
import { isHrefEnabled } from '@/lib/site-config'
import { BoostCard } from '@/components/sports/boost-card'
import { MatchList } from '@/components/sports/match-row'
import { BOOST_EVENTS, BOOSTS } from '@/lib/data/sports'
import { planHome } from '@/lib/home-plan'
import { getT } from '@/lib/i18n/server'
import {
  BoostsLoading,
  DataEmpty,
  DataError,
  DataOffline,
  MatchesLoading,
  RefreshBar,
} from '@/components/loading/data-state'
import { HomeDataPreview, parseHomeDataState } from '@/components/loading/home-data-preview'
import { HomeSkeleton } from '@/components/loading/home-skeleton'

export default async function HomePage({ searchParams }: { searchParams: Promise<{ data?: string }> }) {
  const { t, locale } = await getT()
  const preview = parseHomeDataState((await searchParams).data)
  if (preview === 'page') {
    return (
      <div className="flex flex-col gap-5">
        <HomeDataPreview current={preview} />
        <HomeSkeleton />
      </div>
    )
  }
  const matchesPending = preview === 'loading' || preview === 'slow'
  const matchesBlocked = preview === 'failed' || preview === 'offline' || preview === 'empty'
  const plan = planHome()
  const topBoosts = [...BOOSTS].sort((a, b) => b.odds / b.was - a.odds / a.was).slice(0, 3)
  const banners = bannersFor('LPB', locale).filter((b) => isHrefEnabled(b.href))
  const heroEvent = BOOST_EVENTS[0]
  const heroPick = heroEvent && [...heroEvent.picks].sort((a, b) => b.odds / b.was - a.odds / a.was)[0]
  const boostSlide =
    heroEvent && heroPick && isHrefEnabled('/boosts')
      ? {
          id: 'boost',
          title: t('home.boostsTitle'),
          photoSide: 'left' as const,
          content: (
            <BoostBanner
              eyebrow={`${heroEvent.league} · ${t('boost.ends', { when: heroEvent.endsIn })}`}
              headline={t('boost.boostedTo', { pick: heroPick.isDraw ? t('boost.draw') : heroPick.title })}
              odds={heroPick.odds}
              detail={t('boost.was', { match: `${heroEvent.home} vs ${heroEvent.away}`, was: heroPick.was.toFixed(2) })}
              cta={t('home.betBoost')}
            />
          ),
        }
      : undefined

  const renderSections = (sections: typeof plan.sections) =>
    sections.map((section) =>
      section.kind === 'leagues' ? (
        <LeagueChips key="leagues" leagues={section.leagues} t={t} />
      ) : matchesBlocked ? null : matchesPending ? (
        <MatchesLoading
          key={section.key}
          title={'key' in section.title ? t(section.title.key) : section.title.text}
          slow={preview === 'slow'}
        />
      ) : (
        <MatchList
          key={section.key}
          title={'key' in section.title ? t(section.title.key) : section.title.text}
          matches={section.matches}
          sportId={section.sportId}
          action={
            <Link href={section.href} className="text-xs font-bold text-primary">
              {section.live ? t('home.viewAllLive') : section.key === 'football' ? t('home.allMatches') : t('home.seeAll')}
            </Link>
          }
        />
      ),
    )

  if ((await getFocus()) === 'virtuals') {
    const signedIn = Boolean((await getSession())?.user)
    return (
      <div className="flex flex-col gap-5 md:gap-6">
        {preview && <HomeDataPreview current={preview} />}
        <h1 className="sr-only">{t('vhome.title')}</h1>
        <BannerCarousel banners={banners} label={t('home.featured')} lead={featuredGameSlide(t)} />
        <PopularGames guest={!signedIn} t={t} />

        <section aria-labelledby="sports-heading" className="flex flex-col gap-3 border-t border-border pt-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="sports-heading" className="text-lg font-black">{t('vhome.sportsTitle')}</h2>
            <Link href="/sports" className="flex shrink-0 items-center text-sm font-bold text-primary">
              {t('vhome.allSports')} <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {preview === 'failed' && <DataError subject="matches" />}
          {preview === 'offline' && <DataOffline subject="matches" />}
          {preview === 'empty' && <DataEmpty subject="matches" />}
          {renderSections(plan.sections.filter((s) => s.kind === 'matches').slice(0, 2))}
        </section>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 md:gap-5">
      {preview && <HomeDataPreview current={preview} />}
      <h1 className="sr-only">Wandabet sports betting</h1>
      <BannerCarousel banners={banners} label={t('home.featured')} lead={boostSlide} />

      <HomeTiles tiles={plan.tiles} t={t} />

      {matchesPending ? (
        <BoostsLoading slow={preview === 'slow'} />
      ) : BOOST_EVENTS.length > 0 && (
        <section aria-labelledby="boosts-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="boosts-heading" className="text-lg font-black text-boost">
              {t('home.boostsTitle')}
            </h2>
            <Link href="/boosts" className="flex shrink-0 items-center text-sm font-bold text-primary">
              {t('home.allBoosts')} <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="no-scrollbar -mx-3 flex snap-x gap-3 overflow-x-auto px-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0">
            {topBoosts.map((b) => (
              <BoostCard key={b.id} boost={b} className="w-[85%] max-w-80 shrink-0 snap-start lg:w-auto lg:max-w-none" />
            ))}
          </div>
        </section>
      )}

      {preview === 'refreshing' && <RefreshBar active />}
      {preview === 'failed' && <DataError subject="matches" />}
      {preview === 'offline' && <DataOffline subject="matches" />}
      {preview === 'empty' && <DataEmpty subject="matches" />}

      {renderSections(plan.sections)}
    </div>
  )
}
