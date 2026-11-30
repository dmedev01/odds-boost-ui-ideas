'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { LiteImage } from '@/components/lite/lite-mode'
import type { Banner } from '@/lib/data/banners'
import { cn } from '@/lib/utils'

export function BannerCarousel({ banners, label }: { banners: Banner[]; label: string }) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)

  if (banners.length === 0) return null

  const slideWidth = () => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null
    if (!track || !first) return 1
    return first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0')
  }

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    const next = Math.round(track.scrollLeft / slideWidth())
    setIndex(Math.min(Math.max(next, 0), banners.length - 1))
  }

  const goTo = (target: number) => {
    const clamped = Math.min(Math.max(target, 0), banners.length - 1)
    trackRef.current?.scrollTo({ left: clamped * slideWidth(), behavior: 'smooth' })
  }

  return (
    <section aria-roledescription="carousel" aria-label={label} className="flex flex-col gap-2">
      <ul
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-3 px-3 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {banners.map((banner, i) => (
          <li
            key={banner.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${banners.length}: ${banner.title}`}
            className="w-[88%] shrink-0 snap-start lg:w-full"
          >
            <BannerSlide banner={banner} first={i === 0} />
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold text-muted-foreground" aria-live="polite">
          {index + 1} of {banners.length}
        </p>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {banners.map((b, i) => (
            <span
              key={b.id}
              className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-5 bg-primary' : 'w-1.5 bg-border')}
            />
          ))}
        </div>
        <div className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous banner"
            className="flex size-8 items-center justify-center rounded-lg bg-surface ring-1 ring-border hover:ring-primary disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === banners.length - 1}
            aria-label="Next banner"
            className="flex size-8 items-center justify-center rounded-lg bg-surface ring-1 ring-border hover:ring-primary disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

function BannerSlide({ banner, first }: { banner: Banner; first: boolean }) {
  return (
    <Link
      href={banner.cta.href}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface ring-1 ring-border hover:ring-primary"
    >
      <div className="relative flex min-h-40 flex-col justify-center gap-1.5 bg-brand p-4 text-secondary-foreground md:min-h-56 md:p-7">
        <LiteImage
          kb={banner.imageKb}
          src={banner.image}
          alt=""
          fill
          priority={first}
          loading={first ? undefined : 'lazy'}
          sizes="(min-width: 1024px) 900px, 88vw"
          className="object-cover object-left"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-brand via-brand/80 to-transparent" aria-hidden="true" />
        <div className="relative ml-auto flex w-[70%] max-w-md flex-col gap-1.5">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-primary">{banner.eyebrow}</p>
          <h2 className="text-balance text-2xl font-black leading-tight md:text-4xl">{banner.title}</h2>
          <p className="text-pretty text-sm font-bold leading-snug text-boost md:text-lg">{banner.highlight}</p>
          <span className="mt-1 flex w-fit items-center rounded-lg bg-primary px-3 py-1.5 text-sm font-extrabold text-primary-foreground">
            {banner.cta.label} <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
      <p className="px-4 py-2 text-xs font-semibold leading-relaxed text-muted-foreground">{banner.terms}</p>
    </Link>
  )
}
