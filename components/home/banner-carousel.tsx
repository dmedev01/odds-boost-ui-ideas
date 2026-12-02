'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { BannerCloneContext, BannerFrame, BannerHighlight, PlainBanner } from '@/components/home/banner-frame'
import type { LocalizedBanner } from '@/lib/data/banners'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 5000

type PhotoSide = 'left' | 'right' | 'full'

interface Slide {
  id: string
  title: string
  photoSide?: PhotoSide
  content: ReactNode
}

interface TrackItem {
  key: string
  slide: Slide
  real: number
  clone: boolean
  snap: boolean
}

/** Scroll offset that lines a slide up with the track's start padding. */
function snapLeft(track: HTMLElement, position: number) {
  const item = track.children[position] as HTMLElement | undefined
  if (!item) return 0
  const padding = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0
  return Math.min(Math.max(item.offsetLeft - padding, 0), track.scrollWidth - track.clientWidth)
}

function nearestPosition(track: HTMLElement, snapCount: number) {
  let nearest = 0
  let best = Infinity
  for (let p = 0; p < snapCount; p++) {
    const distance = Math.abs(snapLeft(track, p) - track.scrollLeft)
    if (distance < best) {
      best = distance
      nearest = p
    }
  }
  return nearest
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
  const touchingRef = useRef(false)
  const [mounted, setMounted] = useState(false)
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [tick, setTick] = useState(0)

  const slides: Slide[] = [
    ...(lead ? [lead] : []),
    ...banners.map((banner, i) => ({
      id: banner.id,
      title: banner.label,
      photoSide: banner.copy ? undefined : ('full' as const),
      content: <BannerSlide banner={banner} first={!lead && i === 0} />,
    })),
  ]

  const count = slides.length
  // Copies of the last slide before the first, and of the first two after the last, let the
  // track keep moving forward from the last slide to the first; once it settles on a copy it
  // jumps to the real slide, which looks identical. Copies are added after hydration so the
  // server-rendered first slide never moves.
  const looped = mounted && count > 1
  const snapCount = looped ? count + 2 : count
  const realSlides = slides.map((slide, real) => ({ key: slide.id, slide, real, clone: false, snap: true }))
  const items: TrackItem[] = looped
    ? [
        { key: 'clone-start', slide: slides[count - 1], real: count - 1, clone: true, snap: true },
        ...realSlides,
        { key: 'clone-end', slide: slides[0], real: 0, clone: true, snap: true },
        { key: 'clone-end-2', slide: slides[1], real: 1, clone: true, snap: false },
      ]
    : realSlides

  useEffect(() => setMounted(true), [])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (looped && track) track.scrollLeft = snapLeft(track, 1)
  }, [looped])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const realOf = (p: number) => (looped ? (p - 1 + count) % count : p)

    const settle = () => {
      if (touchingRef.current || !looped) return
      const p = nearestPosition(track, snapCount)
      if (p === 0 || p === count + 1) {
        track.scrollTo({ left: snapLeft(track, p === 0 ? count : 1), behavior: 'instant' })
      }
    }

    const hasScrollEnd = 'onscrollend' in window
    let timer = 0
    const settleSoon = () => {
      if (hasScrollEnd) return
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, 150)
    }
    const onScroll = () => {
      setIndex(realOf(nearestPosition(track, snapCount)))
      settleSoon()
    }
    const onTouchStart = () => {
      touchingRef.current = true
    }
    const onTouchEnd = () => {
      touchingRef.current = false
      settleSoon()
    }

    track.addEventListener('scroll', onScroll, { passive: true })
    track.addEventListener('scrollend', settle)
    track.addEventListener('touchstart', onTouchStart, { passive: true })
    track.addEventListener('touchend', onTouchEnd, { passive: true })
    track.addEventListener('touchcancel', onTouchEnd, { passive: true })
    return () => {
      window.clearTimeout(timer)
      track.removeEventListener('scroll', onScroll)
      track.removeEventListener('scrollend', settle)
      track.removeEventListener('touchstart', onTouchStart)
      track.removeEventListener('touchend', onTouchEnd)
      track.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [looped, count, snapCount])

  const step = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    let p = nearestPosition(track, snapCount)
    if (looped && (p === 0 || p === count + 1)) {
      p = p === 0 ? count : 1
      track.scrollTo({ left: snapLeft(track, p), behavior: 'instant' })
    }
    const target = looped ? p + direction : Math.min(Math.max(p + direction, 0), count - 1)
    track.scrollTo({ left: snapLeft(track, target), behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  }

  const paused = hovered || focused

  useEffect(() => {
    if (paused || count < 2 || prefersReducedMotion()) return
    const timer = window.setTimeout(() => {
      if (document.hidden || touchingRef.current) setTick((t) => t + 1)
      else step(1)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
    // step only reads the track ref; the timer restarts whenever the slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, count, tick, looped])

  if (count === 0) return null

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <ul
        ref={trackRef}
        className="no-scrollbar relative -mx-3 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {items.map(({ key, slide, real, clone, snap }) => (
          <li
            key={key}
            aria-roledescription={clone ? undefined : 'slide'}
            aria-label={clone ? undefined : `${real + 1} of ${count}: ${slide.title}`}
            aria-hidden={clone || undefined}
            inert={clone}
            className={cn(
              'relative flex w-[94%] shrink-0 transition-opacity duration-300 lg:w-[95%]',
              snap && 'snap-start snap-always',
              real === index ? 'opacity-100' : 'opacity-50',
            )}
          >
            {clone ? <BannerCloneContext value={true}>{slide.content}</BannerCloneContext> : slide.content}
            {count > 1 && <SlideDots count={count} active={real} side={slide.photoSide ?? 'right'} />}
          </li>
        ))}
      </ul>

      {count > 1 && (
        <>
          <ArrowButton side="left" label="Previous banner" onClick={() => step(-1)} />
          <ArrowButton side="right" label="Next banner" onClick={() => step(1)} />
        </>
      )}
    </section>
  )
}

/** Position dots drawn on the slide's photo, so they take no space under the carousel. */
function SlideDots({ count, active, side }: { count: number; active: number; side: PhotoSide }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute bottom-1.5 flex justify-center md:bottom-3',
        side === 'full' ? 'inset-x-0' : 'w-[46%] md:w-[45%]',
        side === 'left' && 'left-0',
        side === 'right' && 'right-0',
      )}
    >
      <div className="flex items-center gap-1.5 rounded-full bg-background/85 px-2 py-1.5 shadow-sm ring-1 ring-border">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={cn('h-2 rounded-full', i === active ? 'w-5 bg-primary' : 'w-2 bg-foreground/60')}
          />
        ))}
      </div>
    </div>
  )
}

function ArrowButton({ side, label, onClick }: { side: 'left' | 'right'; label: string; onClick: () => void }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'absolute top-1/2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-foreground shadow-md ring-1 ring-border hover:ring-primary md:flex',
        side === 'left' ? '-left-3' : '-right-3',
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  )
}

function BannerSlide({ banner, first }: { banner: LocalizedBanner; first: boolean }) {
  const { copy } = banner
  if (!copy) return <PlainBanner href={banner.href} photo={banner.photo} alt={banner.label} first={first} />
  return (
    <BannerFrame
      href={banner.href}
      photo={banner.photo}
      first={first}
      eyebrow={copy.title}
      headline={
        <>
          <BannerHighlight>{copy.big}</BannerHighlight> {copy.sub}
        </>
      }
      detail={
        <>
          <span className="md:hidden">{copy.short}</span>
          <span className="hidden md:inline">{copy.terms}</span>
        </>
      }
      cta={copy.cta}
    />
  )
}
