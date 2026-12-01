import Link from 'next/link'
import { ChevronRight, Zap } from 'lucide-react'
import { LiteImage } from '@/components/lite/lite-mode'

export interface BoostBannerProps {
  eyebrow: string
  headline: string
  odds: number
  detail: string
  cta: string
}

export function BoostBanner({ eyebrow, headline, odds, detail, cta }: BoostBannerProps) {
  return (
    <Link
      href="/boosts"
      className="relative flex aspect-[360/120] overflow-hidden rounded-xl bg-brand text-secondary-foreground ring-1 ring-border hover:ring-primary md:aspect-[768/230] lg:aspect-[1140/330] 2xl:aspect-[1440/400]"
    >
      <LiteImage
        kb={380}
        src="/images/hero-football.png"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) 900px, 94vw"
        className="object-cover object-left opacity-70"
      />
      <div className="relative ml-auto flex w-3/4 flex-col justify-center gap-0.5 bg-gradient-to-l from-brand via-brand/90 to-transparent py-2 pl-8 pr-3 md:w-3/5 md:gap-2 md:px-6 md:py-4 lg:px-8">
        <p className="flex items-center gap-1 truncate text-[10px] font-extrabold uppercase tracking-widest text-primary md:text-xs">
          <Zap className="size-3 shrink-0" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="text-balance text-sm font-black leading-tight md:text-2xl lg:text-3xl">
          {headline} <span className="text-boost">{odds.toFixed(2)}</span>
        </h2>
        <p className="truncate text-xs leading-relaxed text-secondary-foreground/80 md:text-sm">{detail}</p>
        <span className="hidden h-9 w-fit items-center gap-1 rounded-lg bg-primary px-4 text-sm font-extrabold text-primary-foreground md:flex">
          {cta} <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
