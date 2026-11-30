import type { Metadata } from 'next'
import { PageHeader } from '@/components/site/page-header'
import { PromoSlot } from '@/components/site/promo-slot'
import { BoostCard } from '@/components/sports/boost-card'
import {
  ACCA_BOOST_MAX_LEGS,
  ACCA_BOOST_MAX_STAKE,
  ACCA_BOOST_MIN_LEGS,
  ACCA_BOOST_MIN_ODDS,
  ACCA_BOOST_MIN_STAKE,
  ACCA_BOOST_TIERS,
  BOOSTS,
} from '@/lib/data/sports'
import { formatMoney, formatOdds } from '@/lib/format'
import { getT } from '@/lib/i18n/server'

export const metadata: Metadata = { title: 'Odds Boosts' }

export default async function BoostsPage() {
  const { t } = await getT()
  const sorted = [...BOOSTS].sort((a, b) => b.odds / b.was - a.odds / a.was)
  const superBoosts = sorted.filter((b) => b.tier === 'Super Boost')
  const daily = sorted.filter((b) => b.tier !== 'Super Boost')

  const groups = [
    { id: 'super', title: t('boosts.super'), events: superBoosts, accent: true },
    { id: 'daily', title: t('boosts.daily'), events: daily, accent: false },
  ].filter((g) => g.events.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('boosts.eyebrow')}
        title={t('boosts.title')}
        description={t('boosts.description')}
        image="/images/hero-football.png"
      />

      <PromoSlot placement="boosts" />

      {groups.length === 0 && (
        <p className="rounded-xl bg-surface p-5 text-sm leading-relaxed text-muted-foreground">{t('boosts.empty')}</p>
      )}

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id} className="flex flex-col gap-3">
          <h2 id={g.id} className={g.accent ? 'text-lg font-black text-boost' : 'text-lg font-black'}>
            {g.title}
          </h2>
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {g.events.map((b) => (
              <BoostCard key={b.id} boost={b} />
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="acca" className="flex flex-col gap-4 rounded-xl bg-surface p-5">
        <div className="flex flex-col gap-1">
          <h2 id="acca" className="text-lg font-black">
            {t('boosts.acca')}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{t('boosts.accaBody')}</p>
        </div>
        <ol className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-7">
          {ACCA_BOOST_TIERS.map((tier) => (
            <li key={tier.legs} className="flex flex-col items-center gap-0.5 rounded-lg bg-surface-2 px-2 py-3">
              <span className="text-xl font-black text-boost">+{tier.pct}%</span>
              <span className="text-xs font-bold text-muted-foreground">{t('boosts.legs', { n: tier.legs })}</span>
            </li>
          ))}
        </ol>
        <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
          <li>{t('boosts.ruleExact', { min: ACCA_BOOST_MIN_LEGS, max: ACCA_BOOST_MAX_LEGS })}</li>
          <li>{t('boosts.ruleOdds', { odds: formatOdds(ACCA_BOOST_MIN_ODDS) })}</li>
          <li>
            {t('boosts.ruleStake', { min: formatMoney(ACCA_BOOST_MIN_STAKE), max: formatMoney(ACCA_BOOST_MAX_STAKE) })}
          </li>
        </ul>
      </section>
    </div>
  )
}
