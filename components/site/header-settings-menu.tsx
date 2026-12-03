'use client'

import { SlidersHorizontal } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { LanguageToggle, useI18n } from '@/components/i18n/i18n-provider'
import { DataSaverToggle } from '@/components/lite/lite-mode'
import { cn } from '@/lib/utils'
import { ThemeToggle } from './theme-toggle'

export function HeaderSettingsMenu({ className }: { className?: string }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const rows = [
    { label: t('header.language'), control: <LanguageToggle /> },
    { label: t('header.dataSaver'), control: <DataSaverToggle /> },
    { label: t('header.theme'), control: <ThemeToggle /> },
  ]

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t('header.settings')}
        className={cn(
          'flex size-9 items-center justify-center rounded-lg transition-colors',
          open ? 'bg-surface text-foreground' : 'text-muted-foreground hover:bg-surface hover:text-foreground',
        )}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute left-0 top-11 z-50 flex w-56 flex-col gap-1 rounded-xl border border-border bg-surface p-2 shadow-xl shadow-black/40"
        >
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 rounded-lg py-0.5 pl-2">
              <span className="text-sm font-bold">{row.label}</span>
              {row.control}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
