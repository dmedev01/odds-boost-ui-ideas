import { useI18n } from '@/components/i18n/i18n-provider'
import { ACCA_BOOST_MIN_LEGS, ACCA_BOOST_MAX_LEGS, ACCA_BOOST_MIN_ODDS, ACCA_BOOST_MIN_STAKE, ACCA_BOOST_MAX_STAKE, type AccaBoost } from '@/lib/data/sports'
import { formatMoney, formatOdds } from '@/lib/format'
import { BoostRates } from './boost-rates'

export function BoostLadder({ boost, extraWin }: { boost: AccaBoost; extraWin: number }) {
  const { t, locale } = useI18n()
  const fr = locale === 'fr'
  const { pct, counted, lowOdds, state } = boost
  return (
    <section aria-label={t('boosts.acca')} className="flex min-w-0 flex-col gap-2 rounded-lg bg-surface-2 p-3 text-sm">
      <h3 className="font-bold">{t('boosts.acca')}</h3>
      <div aria-live="polite" className="flex flex-col gap-1">
        <p className="flex flex-wrap items-baseline justify-between gap-2"><strong className="text-2xl tabular-nums text-boost">{pct > 0 ? '+' : ''}{pct}%</strong><span>{fr ? `Sélections admissibles : ${counted}` : `Qualifying picks: ${counted}`}</span></p>
        {pct > 0 && <p>{fr ? 'Gain supplémentaire potentiel' : 'Potential extra winnings'}: <strong>{formatMoney(extraWin)}</strong></p>}
        {(state === 'over' || state === 'build') && <p>{fr ? `Le boost s’applique de ${ACCA_BOOST_MIN_LEGS} à ${ACCA_BOOST_MAX_LEGS} sélections admissibles.` : `The boost applies to ${ACCA_BOOST_MIN_LEGS}–${ACCA_BOOST_MAX_LEGS} qualifying picks.`}</p>}
        {state === 'stake' && <p>{t('boosts.ruleStake', { min: formatMoney(ACCA_BOOST_MIN_STAKE), max: formatMoney(ACCA_BOOST_MAX_STAKE) })}</p>}
        {lowOdds > 0 && <p>{fr ? `Sélections non comptées : ${lowOdds} (cote inférieure à ${formatOdds(ACCA_BOOST_MIN_ODDS)}).` : `Picks not counted: ${lowOdds} (odds below ${formatOdds(ACCA_BOOST_MIN_ODDS)}).`}</p>}
        {state === 'max' && <p>{fr ? 'Une sélection admissible de plus annule le boost.' : 'One more qualifying pick removes the boost.'}</p>}
      </div>
      <BoostRates counted={counted} applied={pct > 0 ? counted : undefined} />
    </section>
  )
}
