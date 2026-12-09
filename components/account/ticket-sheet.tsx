'use client'

import { useId, useRef, type ReactNode } from 'react'
import { ChevronRight, X } from 'lucide-react'

/** Bottom sheet on phone, side panel on desktop. */
export function TicketSheet({
  title,
  subtitle,
  trigger,
  compact = false,
  children,
}: {
  title: string
  subtitle?: string
  /** Phrasing content only (spans); it renders inside a button. */
  trigger: ReactNode
  /** Inline link: no extra height, tap area kept at 44px by an overlay. */
  compact?: boolean
  children: ReactNode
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
        className={
          compact
            ? "group relative flex items-center rounded text-left after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            : 'group flex min-h-11 w-full flex-col justify-center gap-2 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        }
      >
        {trigger}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 hidden max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-2xl bg-surface p-0 text-foreground ring-1 ring-border backdrop:bg-background/75 open:flex md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:max-h-dvh md:w-[440px] md:rounded-none md:rounded-l-2xl"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border md:hidden" />
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id={titleId} className="truncate text-lg font-black">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 ring-1 ring-border hover:ring-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-4">{children}</div>
      </dialog>
    </>
  )
}

export function SeeDetailsLink({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-xs font-extrabold text-primary group-hover:underline">
      {label}
      <ChevronRight aria-hidden="true" className="size-4" />
    </span>
  )
}
