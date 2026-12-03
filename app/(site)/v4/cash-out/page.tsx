import Link from 'next/link'
import { CashOutDesigns } from '@/components/v4/cash-out/cash-out-designs'

export const metadata = { title: 'Cash out design', robots: { index: false } }

export default function CashOutDesignPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Link href="/v4" className="self-start text-sm font-bold text-primary hover:underline">
          All use cases
        </Link>
        <h1 className="text-2xl font-black text-balance">Cash out</h1>
        <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          Where players see cash out, and the one sheet they use to take it. Tap a Cash out button to try the flow. The
          first confirm returns a changed offer, as the backend can. Sample tickets only; no real bet changes.
        </p>
      </header>
      <CashOutDesigns />
    </div>
  )
}
