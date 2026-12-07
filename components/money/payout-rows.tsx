'use client'

import { useI18n } from '@/components/i18n/i18n-provider'
import { formatMoney } from '@/lib/format'
import { payoutBreakdown, percent } from '@/lib/payout'

type Props = {
  stake: number
  returns: number
  boost?: number
  boostPct?: number
}

export function PayoutRows({ stake, returns, boost = 0, boostPct = 0 }: Props) {
  const { t } = useI18n()
  const p = payoutBreakdown(stake, returns, boost)

  return (
    <>
      {p.taxes.length > 0 && (
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{t('payout.winnings')}</dt>
          <dd className="font-bold tabular-nums">{formatMoney(p.winnings - p.boost)}</dd>
        </div>
      )}
      {p.boost > 0 && (
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{t('payout.boost', { pct: boostPct })}</dt>
          <dd className="font-bold tabular-nums">+{formatMoney(p.boost)}</dd>
        </div>
      )}
      {p.taxes.map((tax) => (
        <div key={tax.id} className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{`${tax.name} (${percent(tax.rate)})`}</dt>
          <dd className="shrink-0 font-bold tabular-nums">{tax.amount > 0 ? `−${formatMoney(tax.amount)}` : formatMoney(0)}</dd>
        </div>
      ))}
      <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-2">
        <dt className="font-bold">{t('payout.potential')}</dt>
        <dd className="shrink-0 text-base font-extrabold tabular-nums text-success">{formatMoney(p.net)}</dd>
      </div>
    </>
  )
}
