'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useId, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { useLiteMode } from '@/components/lite/lite-mode'
import { cn } from '@/lib/utils'

/**
 * Photo files for a banner. Beside text the photo is 400x216 (phone) and
 * 960x520 (desktop); a picture-only banner fills the whole banner at 720x216
 * and 1280x384, so keep its key content near the middle.
 */
export interface BannerPhoto {
  /** Shown below 768px wide. */
  mobile: string
  /** Shown from 768px wide. */
  desktop: string
  /** Size of the phone file, counted as data saved in data-saver mode. */
  kb: number
}

/**
 * True inside the hidden copies the carousel adds at each end so it can loop.
 * Copies reuse the real slide's photo file, so they must not raise its priority
 * or count it twice in the data-saver total.
 */
export const BannerCloneContext = createContext(false)

export interface BannerFrameProps {
  href: string
  photo: BannerPhoto
  photoSide?: 'left' | 'right'
  first?: boolean
  eyebrow: ReactNode
  headline: ReactNode
  detail: ReactNode
  cta: string
}

/**
 * Banner layout shared by every home slide. Only the photo is an image; the
 * background, text and button come from theme tokens, so the banner follows the
 * player's light or dark theme and their language without a second file.
 */
export function BannerFrame({ href, photo, photoSide = 'right', first, eyebrow, headline, detail, cta }: BannerFrameProps) {
  const left = photoSide === 'left'
  return (
    <Link
      href={href}
      className="relative isolate flex min-h-28 w-full overflow-hidden rounded-xl bg-brand text-on-brand ring-1 ring-on-brand/10 hover:ring-primary md:min-h-48"
    >
      <div
        aria-hidden="true"
        className={cn('absolute inset-y-0 -z-10 w-[58%] md:w-[60%]', left ? 'left-0' : 'right-0')}
      >
        <Photo photo={photo} first={first} className={cn('size-full object-cover', left ? 'object-left' : 'object-right')} />
        <BrandTint left={left} />
      </div>
      <div
        className={cn(
          'flex w-[62%] flex-col justify-center gap-0.5 px-3 py-2.5 md:gap-1 md:px-6 md:py-4',
          left && 'ml-auto',
        )}
      >
        <p className="flex shrink-0 items-center gap-1 text-[11px] font-extrabold uppercase leading-tight tracking-widest text-on-brand/85 md:text-xs">
          {eyebrow}
        </p>
        <h2 className="text-pretty text-sm font-black leading-tight md:text-lg">{headline}</h2>
        <p className="text-pretty text-xs font-semibold leading-snug text-on-brand/80">{detail}</p>
        <div className="mt-1 hidden items-center gap-2 md:flex">
          <span className="flex h-8 items-center gap-1 rounded-lg bg-primary px-4 text-sm font-extrabold text-primary-foreground">
            {cta} <ChevronRight className="size-4" aria-hidden="true" />
          </span>
          <span className="flex h-7 items-center rounded-full px-2 text-xs font-black ring-1 ring-on-brand/30">21+</span>
        </div>
        <span className="sr-only md:hidden">{cta}</span>
      </div>
    </Link>
  )
}

/**
 * Banner for a picture sent without text: the photo fills the banner as is, with
 * no brand tint or fade. Data-saver mode shows no photo, so the picture's
 * description stands in for it.
 */
export function PlainBanner({ href, photo, alt, first }: { href: string; photo: BannerPhoto; alt: string; first?: boolean }) {
  const { lite } = useLiteMode()
  return (
    <Link
      href={href}
      className="relative flex min-h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-brand text-on-brand ring-1 ring-on-brand/10 hover:ring-primary md:min-h-48"
    >
      <Photo photo={photo} first={first} alt={alt} full className="absolute inset-0 size-full object-cover" />
      {lite && <span className="text-pretty px-4 text-center text-sm font-black leading-tight md:text-lg">{alt}</span>}
    </Link>
  )
}

/** Big number or word at the start of a headline, such as "200%". */
export function BannerHighlight({ children }: { children: ReactNode }) {
  return <span className="text-xl leading-none text-brand-accent md:text-3xl">{children}</span>
}

/**
 * Washes the photo in the tenant's brand color without darkening it: a color
 * layer gives the whole picture a light brand cast, and the photo fades into the
 * brand background behind the text. Data-saver mode shows no photo, so it skips
 * the tint too.
 */
function BrandTint({ left }: { left: boolean }) {
  const { lite } = useLiteMode()
  if (lite) return null
  return (
    <>
      <div className="absolute inset-0 bg-brand opacity-40 mix-blend-color" />
      <div
        className={cn(
          'absolute inset-0 from-brand from-5% via-brand/60 via-30% to-brand/0 to-70%',
          left ? 'bg-gradient-to-l' : 'bg-gradient-to-r',
        )}
      />
    </>
  )
}

const PHOTO_SIZE = {
  side: { mobile: [400, 216], desktop: [960, 520] },
  full: { mobile: [720, 216], desktop: [1280, 384] },
} as const

function Photo({
  photo,
  first,
  alt = '',
  full,
  className,
}: {
  photo: BannerPhoto
  first?: boolean
  alt?: string
  full?: boolean
  className: string
}) {
  const { lite, register, unregister } = useLiteMode()
  const size = PHOTO_SIZE[full ? 'full' : 'side']
  const clone = useContext(BannerCloneContext)
  const id = useId()
  const priority = first && !clone

  useEffect(() => {
    if (!lite || clone) return
    register(id, photo.kb)
    return () => unregister(id)
  }, [lite, clone, id, photo.kb, register, unregister])

  if (lite) return null
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={photo.desktop} width={size.desktop[0]} height={size.desktop[1]} />
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image cannot switch files by screen width, so phones would download the desktop photo too. */}
      <img
        src={photo.mobile}
        alt={alt}
        width={size.mobile[0]}
        height={size.mobile[1]}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={className}
      />
    </picture>
  )
}
