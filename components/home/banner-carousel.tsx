'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { LiteImage } from '@/components/lite/lite-mode'
import type { Banner } from '@/lib/data/banners'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 5000

interface Slide {
  id: string
  title: string
  content: ReactNode
}

export function BannerCarousel({
  banners,
  label,
  lead,
}: {
  banners: Banner[]
  label: string
  lead?: Slide
}) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [tick, setTick] = useState(0)

  const slides: Slide[] = [
    ...(lead ? [lead] : []),
    ...banners.map((banner, i) => ({
      id: banner.id,
      title: banner.title,
      content: <BannerSlide banner={banner} first={!lead && i === 0} />,
    })),
  ]

  const count = slides.length
  const paused = hovered || focused || stopped

  useEffect(() => {
    if (paused || count < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setTimeout(() => {
      if (document.hidden) setTick((t) => t + 1)
      else goTo((index + 1) % count)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
    // goTo only reads the track ref; the timer restarts whenever the slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, count, tick])

  if (count === 0) return null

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
    setIndex(Math.min(Math.max(next, 0), slides.length - 1))
  }

  const goTo = (target: number) => {
    const clamped = Math.min(Math.max(target, 0), slides.length - 1)
    trackRef.current?.scrollTo({ left: clamped * slideWidth(), behavior: 'smooth' })
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="flex flex-col gap-2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <ul
        ref={trackRef}
        onScroll={onScroll}
        className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-[7%] md:gap-3 lg:mx-0 lg:px-[5%]"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            className={cn(
              'w-[86%] shrink-0 snap-center transition-opacity duration-300 lg:w-[90%]',
              i === index ? 'opacity-100' : 'opacity-50',
            )}
          >
            {slide.content}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {count > 1 && (
            <button
              type="button"
              onClick={() => setStopped((s) => !s)}
              aria-label={stopped ? 'Play banners' : 'Pause banners'}
              className="flex size-7 items-center justify-center rounded-md bg-surface text-muted-foreground ring-1 ring-border hover:text-foreground hover:ring-primary"
            >
              {stopped ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
            </button>
          )}
          <p className="text-xs font-bold text-muted-foreground" aria-live={paused ? 'polite' : 'off'}>
            {index + 1} of {count}
          </p>
        </div>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {slides.map((s, i) => (
            <span
              key={s.id}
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
            disabled={index === slides.length - 1}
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
  const { artwork } = banner
  if (artwork) {
    const phone = banner.mobileArtwork ?? artwork
    // Artwork spec: mobile 360x92, tablet 768x195, laptop 1140x290, large 1440x366.
    return (
      <Link
        href={banner.cta.href}
        className="block aspect-[360/92] overflow-hidden rounded-xl bg-brand ring-1 ring-border hover:ring-primary md:aspect-[768/195] lg:aspect-[1140/290] 2xl:aspect-[1440/366]"
      >
        <LiteImage
          kb={phone.kb}
          src={phone.src}
          alt={phone.alt}
          width={phone.width}
          height={phone.height}
          priority={first}
          loading={first ? undefined : 'lazy'}
          sizes="88vw"
          className="size-full object-cover md:hidden"
        />
        <LiteImage
          kb={artwork.kb}
          src={artwork.src}
          alt={artwork.alt}
          width={artwork.width}
          height={artwork.height}
          loading="lazy"
          sizes="(min-width: 1024px) 900px, 100vw"
          className="hidden size-full object-cover md:block"
        />
        <span className="sr-only">{banner.cta.label}</span>
      </Link>
    )
  }

  return (
    <Link
      href={banner.cta.href}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-surface ring-1 ring-border hover:ring-primary"
    >
      <div className="relative bg-brand text-secondary-foreground">
        <LiteImage
          kb={banner.imageKb}
          src={banner.image}
          alt=""
          fill
          priority={first}
          loading={first ? undefined : 'lazy'}
          sizes="(min-width: 1024px) 900px, 88vw"
          className="object-cover object-left opacity-70"
        />
        <div className="relative ml-auto flex min-h-56 max-w-md flex-col justify-center gap-3 bg-gradient-to-l from-brand via-brand/85 to-transparent p-6 md:min-h-72 md:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary">{banner.eyebrow}</p>
          <h2 className="text-balance text-3xl font-black leading-tight md:text-4xl">{banner.title}</h2>
          <p className="text-pretty text-sm font-bold leading-relaxed text-boost md:text-base">{banner.highlight}</p>
          <span className="flex h-10 w-fit items-center gap-1 rounded-lg bg-primary px-4 text-sm font-extrabold text-primary-foreground">
            {banner.cta.label} <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        </div>
      </div>
      <p className="px-4 py-2 text-xs font-semibold leading-relaxed text-muted-foreground">{banner.terms}</p>
    </Link>
  )
}
