'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Share2 } from 'lucide-react'

export function BackButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => {
        const fromSite = document.referrer.startsWith(window.location.origin)
        if (fromSite && window.history.length > 1) router.back()
        else router.push('/virtuals')
      }}
      className="flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-surface-2"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </button>
  )
}

export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  async function share() {
    const url = `${window.location.origin}${path}`
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {}
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {}
  }

  return (
    <>
      <button
        type="button"
        onClick={share}
        aria-label={`Share ${title}`}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-surface-2"
      >
        {copied ? <Check className="size-5 text-primary" aria-hidden="true" /> : <Share2 className="size-5" aria-hidden="true" />}
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Link copied' : ''}
      </span>
      {copied && (
        <span className="fixed inset-x-0 bottom-20 z-50 mx-auto w-fit rounded-full bg-foreground px-4 py-2 text-sm font-extrabold text-background">
          Link copied
        </span>
      )}
    </>
  )
}

export function SessionTimer() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [])
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return <span className="tabular-nums">{`${mm}:${ss}`}</span>
}
