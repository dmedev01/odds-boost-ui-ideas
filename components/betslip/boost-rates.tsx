'use client'

import { useI18n } from '@/components/i18n/i18n-provider'
import { ACCA_BOOST_TIERS } from '@/lib/data/sports'

export function BoostRates({ applied }: { applied?: number }) {
  const { locale } = useI18n()
  const fr = locale === 'fr'
  return (
    <details className="min-w-0 border-t border-border text-sm">
      <summary className="cursor-pointer py-3 font-bold text-foreground">{fr ? 'Voir tous les taux' : 'View all rates'}</summary>
      <table className="w-full text-left tabular-nums">
        <caption className="sr-only">{fr ? 'Taux par nombre exact de sélections admissibles' : 'Rates by exact qualifying selection count'}</caption>
        <thead className="text-muted-foreground"><tr><th scope="col">{fr ? 'Sélections admissibles' : 'Qualifying picks'}</th><th scope="col" className="text-right">Boost</th></tr></thead>
        <tbody>{ACCA_BOOST_TIERS.map(({ legs, pct }) => <tr key={legs} className="border-t border-border">
          <th scope="row" className="py-1.5 font-medium">{legs}{applied === legs && (fr ? ' · Votre pari' : ' · Your slip')}</th><td className="text-right font-bold">+{pct}%</td>
        </tr>)}</tbody>
      </table>
    </details>
  )
}
