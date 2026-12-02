'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { BannerFrame, BannerHighlight } from '@/components/home/banner-frame'
import type { LocalizedBanner } from '@/lib/data/banners'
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
  banners: LocalizedBanner[]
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

  // First and last slides sit flush with the page edge; middle slides are centred so both neighbours peek.
  const centredLeft = (track: HTMLElement, slide: HTMLElement) =>
    slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2

  const onScroll = () => {
    const track = trackRef.current
    if (!track) return
    const items = Array.from(track.children) as HTMLElement[]
    const maxLeft = track.scrollWidth - track.clientWidth
    let nearest = 0
    let best = Infinity
    items.forEach((item, i) => {
      const target = Math.min(Math.max(centredLeft(track, item), 0), maxLeft)
      const distance = Math.abs(target - track.scrollLeft)
      if (distance < best) {
        best = distance
        nearest = i
      }
    })
    setIndex(nearest)
  }

  const goTo = (target: number) => {
    const track = trackRef.current
    const clamped = Math.min(Math.max(target, 0), slides.length - 1)
    const slide = track?.children[clamped] as HTMLElement | undefined
    if (!track || !slide) return
    track.scrollTo({ left: centredLeft(track, slide), behavior: 'smooth' })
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
        className="no-scrollbar -mx-3 flex snap-x snap-mandatory scroll-px-3 gap-1.5 overflow-x-auto px-3 md:gap-3 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            className={cn(
              'flex w-[94%] shrink-0 snap-center transition-opacity duration-300 lg:w-[95%]',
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

function BannerSlide({ banner, first }: { banner: LocalizedBanner; first: boolean }) {
  return (
    <BannerFrame
      href={banner.href}
      photo={banner.photo}
      first={first}
      eyebrow={banner.title}
      headline={
        <>
          <BannerHighlight>{banner.big}</BannerHighlight> {banner.sub}
        </>
      }
      detail={
        <>
          <span className="md:hidden">{banner.short}</span>
          <span className="hidden md:inline">{banner.terms}</span>
        </>
      }
      cta={banner.cta}
    />
  )
}
