import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { getLotteryGames } from '@/lib/lottery/catalogue'
import { isTestService, listResults } from '@/lib/lottery/player'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'Lottery results' }

export default async function LotteryResultsPage() {
  if (!isProductEnabled('lotteries')) notFound()
  const catalogue = await getLotteryGames()
  const results = catalogue.ok ? await listResults(catalogue.games) : []

  return (
    <div className="flex flex-col gap-4">
      <LotteryTabs active="results" />
      {results.length === 0 ? (
        <p role="status" className="rounded-xl bg-surface p-6 text-center font-bold ring-1 ring-border">
          No results to show right now.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-xl bg-surface ring-1 ring-border">
          {results.map((r) => (
            <li key={r.gameCode} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex min-w-0 flex-col">
                <Link href={`/lotteries?game=${encodeURIComponent(r.gameCode)}`} className="font-extrabold hover:underline">
                  {r.gameName}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {new Date(r.drawnAt).toLocaleString('en-GB', { timeZone: 'Africa/Douala', dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <span className="text-sm font-bold tabular-nums">{r.outcome}</span>
            </li>
          ))}
        </ul>
      )}
      {isTestService() && (
        <p className="text-xs leading-relaxed text-muted-foreground">Test service: these are sample results, not real draws.</p>
      )}
    </div>
  )
}
