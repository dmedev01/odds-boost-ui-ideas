'use client'

/** Crest image. Reports a missing or broken URL so the badge (and its opponent) can drop to the next level. */
export function TeamCrest({ src, onFail }: { src: string; onFail: () => void }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- crest URLs come from the feed on any host
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={onFail}
      // The image can fail before hydration attaches onError.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) onFail()
      }}
      className="size-full object-contain"
    />
  )
}
