'use client'

import { useEffect, useState } from 'react'
import { Loader2, RotateCw } from 'lucide-react'
import { cn } from '@/lib/utils'

const SLOW_AFTER_MS = 15000
// Until the provider URL is wired, the placeholder pretends to load so the loading state is visible.
const PLACEHOLDER_LOAD_MS = 1500

type Status = 'loading' | 'slow' | 'ready'

export function GameFrame({ name, src, label }: { name: string; src?: string; label: string }) {
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    setStatus('loading')
    const slow = setTimeout(() => setStatus((s) => (s === 'loading' ? 'slow' : s)), SLOW_AFTER_MS)
    const fake = src ? undefined : setTimeout(() => setStatus('ready'), PLACEHOLDER_LOAD_MS)
    return () => {
      clearTimeout(slow)
      if (fake) clearTimeout(fake)
    }
  }, [src, attempt])

  return (
    <div
      className="relative h-[calc(100dvh-18rem-env(safe-area-inset-bottom))] min-h-72 w-full overflow-hidden rounded-xl bg-brand ring-1 ring-border lg:h-[calc(100dvh-17rem)]"
      aria-busy={status !== 'ready'}
    >
      {src ? (
        <iframe
          key={attempt}
          src={src}
          title={name}
          onLoad={() => setStatus('ready')}
          allow="autoplay; fullscreen"
          className={cn('size-full border-0 transition-opacity duration-300', status === 'ready' ? 'opacity-100' : 'opacity-0')}
        />
      ) : (
        status === 'ready' && (
          <div className="flex size-full items-center justify-center">
            <span className="text-sm font-bold text-foreground/70">{label}</span>
          </div>
        )
      )}

      {status !== 'ready' && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-brand p-6 text-center">
          {status === 'loading' ? (
            <>
              <Loader2 className="size-8 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
              <p className="text-sm font-extrabold">Loading {name}</p>
              <p className="text-xs font-semibold text-foreground/70">This can take a few seconds on mobile data.</p>
            </>
          ) : (
            <>
              <p className="text-sm font-extrabold">{name} is taking longer than usual</p>
              <p className="max-w-xs text-pretty text-xs font-semibold leading-relaxed text-foreground/70">
                Check your connection, then try again. Your balance is not affected.
              </p>
              <button
                type="button"
                onClick={() => setAttempt((a) => a + 1)}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-extrabold text-primary-foreground"
              >
                <RotateCw className="size-4" aria-hidden="true" />
                Try again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
