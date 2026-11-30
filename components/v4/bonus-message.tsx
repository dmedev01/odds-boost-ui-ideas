'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Gift } from 'lucide-react'

export function BonusMessage() {
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="min-h-11 self-start rounded-lg bg-surface-2 px-4 text-sm font-bold text-foreground ring-1 ring-border">Preview bonus message</button>
    <dialog ref={dialog} aria-labelledby="bonus-message-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-surface p-5 text-foreground backdrop:bg-background/80">
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 text-sm font-bold text-muted-foreground"><Gift className="size-5" aria-hidden="true"/>Sample bonus message</p>
        <h2 id="bonus-message-title" className="text-2xl font-black">2,000 FCFA free bet</h2>
        <p className="text-sm leading-relaxed">For a multiple with at least 3 selections, each at odds of 1.50 or higher. Expires 30 Nov 2026. This is betting credit, not cash you can withdraw.</p>
        <button className="min-h-11 rounded-lg bg-primary px-4 font-bold text-primary-foreground" onClick={() => { dialog.current?.close(); router.push('/account/bonuses?view=free-bet#free-bet') }}>View bonus details</button>
        <button className="min-h-11 rounded-lg bg-surface-2 font-bold text-foreground" onClick={() => dialog.current?.close()}>Later</button>
      </div>
    </dialog>
  </>
}
