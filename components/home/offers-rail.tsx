import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { PROMOTIONS } from '@/lib/data/catalog'
import { isHrefEnabled } from '@/lib/site-config'

export function OffersRail() {
  const offers = PROMOTIONS.filter((p) => isHrefEnabled(p.cta.href))
  if (offers.length === 0) return null
  return (
    <section aria-labelledby="offers-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="offers-heading" className="text-lg font-black">
          Offers <span className="text-sm font-bold text-muted-foreground">· {offers.length}</span>
        </h2>
        <Link href="/promotions" className="flex shrink-0 items-center text-sm font-bold text-primary">
          All offers <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className="no-scrollbar -mx-3 flex snap-x gap-3 overflow-x-auto px-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0">
        {offers.map((p) => (
          <li key={p.id} className="w-[78%] max-w-72 shrink-0 snap-start lg:w-auto lg:max-w-none">
            <Link
              href={p.cta.href}
              className="flex h-full flex-col gap-2 rounded-xl bg-surface p-4 ring-1 ring-border hover:ring-primary"
            >
              <span className="w-fit rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-primary">
                {p.badge}
              </span>
              <span className="text-balance font-black leading-snug">{p.title}</span>
              {p.terms[0] && <span className="text-xs font-semibold text-muted-foreground">{p.terms[0]}</span>}
              <span className="mt-auto flex items-center pt-1 text-sm font-extrabold text-primary">
                {p.cta.label} <ChevronRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
