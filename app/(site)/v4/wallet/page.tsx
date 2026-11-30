import Link from 'next/link'
import { WalletFlow } from '@/components/v4/wallet-flow'

export const metadata = { title: 'Wallet design review', robots: { index: false } }

export default async function WalletReview({ searchParams }: { searchParams: Promise<{ flow?: string }> }) {
  const flow = (await searchParams).flow === 'withdraw' ? 'withdraw' : 'deposit'
  return <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
    <h1 className="text-2xl font-black">Wallet design review</h1>
    <nav aria-label="Preview flow" className="flex gap-2">{(['deposit', 'withdraw'] as const).map(v => <Link key={v} href={`/v4/wallet?flow=${v}`} aria-current={v === flow ? 'page' : undefined} className="rounded-lg bg-surface px-4 py-3 text-sm font-bold capitalize aria-[current=page]:bg-brand">{v}</Link>)}</nav>
    <WalletFlow key={flow} flow={flow} />
  </div>
}
