import { BonusMessage } from './bonus-message'
import { DefinitionRows, Panel } from './ui-states'

export function BonusBalance({ expanded }: { expanded: boolean }) {
  return <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
    <header><h1 className="text-2xl font-black">My bonuses</h1><p className="text-sm text-muted-foreground">Sample balances only. Your wallet is unchanged.</p></header>
    <section aria-label="Sample bonus balance" className="flex flex-col gap-2 rounded-xl bg-brand p-5 text-foreground">
      <p className="text-sm font-bold">Total bonus credit</p><p className="text-3xl font-black tabular-nums">7,000 FCFA</p><p className="text-sm">Separate from your cash balance. Not available for withdrawal.</p>
    </section>
    <Panel title="Active bonuses">
      <details id="free-bet" key={String(expanded)} open={expanded} className="scroll-mt-28 rounded-lg bg-surface-2 px-3"><summary className="cursor-pointer py-3 font-bold">Free bet · 2,000 FCFA</summary><div className="pb-3"><DefinitionRows rows={[[ 'Bet type', 'Multiple' ], ['Minimum selections', '3'], ['Minimum odds per selection', '1.50'], ['Expires', '30 Nov 2026']]} /></div></details>
      <details className="rounded-lg bg-surface-2 px-3"><summary className="cursor-pointer py-3 font-bold">Welcome bonus · 5,000 FCFA</summary><div className="flex flex-col gap-2 pb-3"><label htmlFor="bonus-progress" className="text-sm">Wagering progress: 12,000 of 25,000 FCFA</label><progress id="bonus-progress" value={12000} max={25000} className="w-full accent-primary"/><p className="text-sm">At least 3 selections at odds of 1.50 or higher each. Expires 30 Nov 2026.</p></div></details>
    </Panel>
    <BonusMessage />
  </div>
}
