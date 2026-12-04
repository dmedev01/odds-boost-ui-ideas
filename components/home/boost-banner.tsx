import { Zap } from 'lucide-react'
import { BannerFrame } from '@/components/home/banner-frame'
import { BOOST_PHOTO } from '@/lib/data/banners'

export interface BoostBannerProps {
  eyebrow: string
  headline: string
  odds: number
  detail: string
  cta: string
}

export function BoostBanner({ eyebrow, headline, odds, detail, cta }: BoostBannerProps) {
  return (
    <BannerFrame
      href="/boosts"
      photo={BOOST_PHOTO}
      photoSide="left"
      first
      eyebrow={
        <>
          <Zap className="size-3 shrink-0" aria-hidden="true" />
          {eyebrow}
        </>
      }
      headline={
        <>
          {headline} <span className="text-brand-accent">{odds.toFixed(2)}</span>
        </>
      }
      detail={detail}
      cta={cta}
    />
  )
}
