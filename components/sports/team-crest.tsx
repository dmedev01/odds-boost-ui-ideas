'use client'

import { useState, type ReactNode } from 'react'

/** Crest image that swaps to the next fallback when the URL is missing or broken. */
export function TeamCrest({ src, fallback }: { src: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false)
  if (failed) return fallback
  return (
    // eslint-disable-next-line @next/next/no-img-element -- crest URLs come from the feed on any host
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      // The image can fail before hydration attaches onError.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true)
      }}
      className="size-full object-contain"
    />
  )
}
