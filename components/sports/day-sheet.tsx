'use client'

import { useId, useRef } from 'react'
import Link from 'next/link'
import { CalendarDays, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface DayOption {
  key: string
  label: string
  count: number
  href: string
  active: boolean
}

/** Every upcoming day with its match count. Empty days stay in place, greyed out, so dates never shift. */
export function DaySheet({
  days,
  activeLabel,
  labels,
}: {
  days: DayOption[]
  /** Set when the chosen day is beyond the tab strip, so the button shows it. */
  activeLabel?: string
  labels: { open: string; title: string; close: string; none: string }
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const close = () => dialogRef.current?.close()

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={cn(
          'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-extrabold ring-1',
          activeLabel ? 'bg-surface-2 text-foreground ring-primary' : 'bg-surface text-muted-foreground ring-border hover:text-foreground',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        )}
      >
        <CalendarDays aria-hidden="true" className="size-4" />
        {activeLabel ?? labels.open}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 hidden max-h-[80dvh] w-full max-w-none flex-col overflow-hidden rounded-t-2xl bg-surface p-0 text-foreground ring-1 ring-border backdrop:bg-background/75 open:flex md:inset-auto md:m-auto md:max-h-[80dvh] md:w-[420px] md:rounded-2xl"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border md:hidden" />
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 id={titleId} className="text-lg font-black">
            {labels.title}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 ring-1 ring-border hover:ring-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        <ul className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-8 pt-3">
          {days.map((d) => (
            <li key={d.key} className="border-b border-border last:border-b-0">
              {d.count === 0 && !d.active ? (
                <span aria-disabled="true" className="flex min-h-12 items-center justify-between gap-3 px-1 text-sm text-muted-foreground opacity-50">
                  <span className="font-bold">{d.label}</span>
                  <span className="text-xs">{labels.none}</span>
                </span>
              ) : (
                <Link
                  href={d.href}
                  onClick={close}
                  aria-current={d.active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-12 items-center justify-between gap-3 rounded-lg px-1 text-sm hover:bg-surface-2',
                    d.active && 'text-primary',
                  )}
                >
                  <span className="font-bold">{d.label}</span>
                  <span className="text-xs font-bold tabular-nums text-muted-foreground">{d.count}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}
