'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Gift, X } from 'lucide-react'

type Variant = 'new' | 'expiring'

const COPY: Record<Variant, { title: string; detail: string }> = {
  new: { title: 'You have a 2,000 FCFA free bet', detail: 'Expires 30 Nov 2026' },
  expiring: { title: 'Your 2,000 FCFA free bet expires tomorrow', detail: 'Use it on a multiple before 30 Nov 2026' },
}

export function BonusMessage({ variant = 'new' }: { variant?: Variant }) {
  const [dismissed, setDismissed] = useState(false)
  const { title, detail } = COPY[variant]

  if (dismissed) {
    return <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-4 py-3 text-sm text-muted-foreground">
      <span>Closed. It won&apos;t show again for this bonus.</span>
      <button type="button" onClick={() => setDismissed(false)} className="min-h-11 rounded-lg px-3 font-bold text-foreground underline underline-offset-4">Show again (preview)</button>
    </div>
  }

  return <section aria-label="Bonus notice" className="flex items-center gap-3 rounded-lg bg-surface-2 py-2 pl-4 pr-1 ring-1 ring-primary/60">
    <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15" aria-hidden="true">
      <span className="gift-ring absolute inset-0 rounded-full bg-primary/40" />
      <Gift className="gift-wiggle relative size-5 text-primary" />
    </span>
    <p className="flex min-w-0 flex-1 flex-col text-sm leading-snug">
      <span className="font-bold text-foreground">{title}</span>
      <span className="text-muted-foreground">{detail}</span>
    </p>
    <Link href="/account/bonuses?view=free-bet#free-bet" className="flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-primary">View</Link>
    <button type="button" aria-label="Close bonus notice" onClick={() => setDismissed(true)} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground">
      <X className="size-5" aria-hidden="true" />
    </button>
  </section>
}
