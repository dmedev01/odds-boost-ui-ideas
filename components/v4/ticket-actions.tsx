'use client'

import { useState } from 'react'
import { DefinitionRows } from './ui-states'

const primary = 'min-h-11 rounded-lg bg-primary px-4 font-extrabold text-primary-foreground'
const secondary = 'min-h-11 rounded-lg bg-surface-2 px-4 font-bold text-foreground ring-1 ring-border'

export function TicketActions({ action }: { action: 'cash-out' | 'repeat' }) {
  const [stage, setStage] = useState<'start' | 'review' | 'done'>('start')
  const [changed, setChanged] = useState(false)
  const cash = action === 'cash-out'
  const offer = changed ? '3,720 FCFA' : '3,940 FCFA'
  const title = cash ? 'Cash out' : 'Repeat bet'
  function reset() { setStage('start'); setChanged(false) }
  return <section aria-label={title} className="flex flex-col gap-4 rounded-xl bg-surface p-4 text-foreground md:p-6">
    <header><p className="text-sm font-bold text-muted-foreground">Sample ticket #{cash ? '48213' : '48214'}</p><h2 className="text-2xl font-black">{title}</h2></header>
    <p className="text-sm leading-relaxed text-muted-foreground">Preview only. Your tickets, betslip and balance stay unchanged.</p>
    {cash ? <>
      <DefinitionRows rows={[[ 'Stake', '1,000 FCFA' ], ['Potential return', '6,180 FCFA'], ['Selections', '2 won · 1 in play']]} />
      <div aria-live="polite" className="rounded-lg bg-brand p-4 text-foreground"><p className="text-sm font-bold">{stage === 'done' ? 'Cash out confirmed in preview' : changed ? 'Updated offer' : 'Cash out offer'}</p><p className="text-3xl font-black tabular-nums">{offer}</p>{changed && <p className="text-sm">Previous offer: 3,940 FCFA</p>}</div>
      {stage === 'review' && <p className="text-sm">{changed ? 'The offer has changed. ' : ''}Accepting this amount would close the whole ticket instead of waiting for the final result.</p>}
    </> : <>
      <p role="status" className="font-bold">{stage === 'done' ? 'Preview slip · 2 selections copied' : stage === 'review' ? '2 available · 1 skipped' : 'Original ticket · 3 selections'}</p>
      <ul className="divide-y divide-border rounded-lg bg-surface-2 px-3">{[['Arsenal to win', 'Man United vs Arsenal', '2.35', '2.10'], ['Over 2.5 goals', 'Coton Sport vs Canon Yaoundé', '1.85', '1.85'], ['Real Madrid to win', 'Real Madrid vs Sevilla', '1.42', 'Started']].filter((_, i) => stage !== 'done' || i !== 2).map(([pick, event, old, now]) => <li key={event} className="flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{pick}</p><p className="text-sm text-muted-foreground">{event}</p></div><div className="text-right text-sm tabular-nums">{stage !== 'start' && old !== now && now !== 'Started' && <del className="block text-muted-foreground" aria-label={`Previous odds ${old}`}>{old}</del>}<strong>{stage === 'start' ? old : now}</strong></div></li>)}</ul>
      <p className="text-sm text-muted-foreground">{stage === 'start' ? 'Review which selections are still available at current odds.' : stage === 'review' ? 'Real Madrid vs Sevilla has started and will not be copied. Arsenal odds changed from 2.35 to 2.10.' : 'No stake was copied and no bet was placed.'}</p>
    </>}
    {stage === 'done' ? <button className={secondary} onClick={reset}>Restart preview</button> : <>
      <button className={primary} onClick={() => setStage(stage === 'start' ? 'review' : 'done')}>{stage === 'start' ? cash ? 'Review cash out' : 'Review repeat bet' : cash ? `Confirm ${offer}` : 'Copy 2 selections to preview slip'}</button>
      {stage === 'review' && <><button className={secondary} onClick={() => setStage('start')}>Cancel</button>{cash && !changed && <button className="min-h-11 text-sm font-bold underline" onClick={() => setChanged(true)}>Preview an offer change</button>}</>}
    </>}
  </section>
}
