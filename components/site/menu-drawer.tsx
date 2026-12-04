'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useRef } from 'react'
import { Download, Menu, Smartphone, X } from 'lucide-react'
import { APP_DOWNLOAD_URL } from '@/lib/app-download'
import { LanguageToggle, useI18n } from '@/components/i18n/i18n-provider'
import { DataSaverToggle } from '@/components/lite/lite-mode'
import { cn } from '@/lib/utils'
import { isActive, MENU_GROUPS } from './nav-items'
import { NewBadge } from './new-badge'
import { ThemeToggle } from './theme-toggle'

export function MenuDrawer({ className }: { className?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const { t } = useI18n()

  const open = () => {
    dialogRef.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
  }
  const close = () => dialogRef.current?.close()

  const settingsRows = [
    { label: t('header.language'), control: <LanguageToggle /> },
    { label: t('header.dataSaver'), control: <DataSaverToggle /> },
    { label: t('header.theme'), control: <ThemeToggle /> },
  ]

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={t('nav.openMenu')}
        aria-haspopup="dialog"
        className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-surface', className)}
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="site-menu-title"
        onClose={() => {
          document.documentElement.style.overflow = ''
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        className="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none overflow-y-auto border-r border-border bg-surface p-0 text-foreground backdrop:bg-black/60"
      >
        <div className="flex min-h-full flex-col pb-6">
          <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-surface pl-4 pr-2">
            <h2 id="site-menu-title" className="text-base font-extrabold">
              {t('nav.menu')}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t('nav.closeMenu')}
              className="flex size-10 items-center justify-center rounded-lg hover:bg-surface-2"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={t('nav.menu')} className="flex flex-col">
            {MENU_GROUPS.map((group) => (
              <section key={group.labelKey} aria-labelledby={`menu-${group.labelKey}`} className="flex flex-col pt-4">
                <h3
                  id={`menu-${group.labelKey}`}
                  className="px-4 pb-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground"
                >
                  {t(group.labelKey)}
                </h3>
                <ul className="flex flex-col">
                  {group.items.map((item) => {
                    const active = isActive(item, pathname, search)
                    const Icon = item.icon
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={close}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'relative mx-2 flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-bold hover:bg-surface-2',
                            active &&
                              'bg-surface-2 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-primary',
                          )}
                        >
                          <Icon
                            className={cn('size-5 shrink-0', item.labelKey === 'nav.boosts' ? 'text-primary' : 'text-muted-foreground')}
                            aria-hidden="true"
                          />
                          {t(item.labelKey)}
                          {item.labelKey === 'nav.live' && (
                            <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
                          )}
                          {item.isNew && <NewBadge className="ml-0 translate-y-0 px-1.5 py-0.5 text-[10px]" />}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className="px-2 pt-4">
            <a href={APP_DOWNLOAD_URL} className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-3">
              <Smartphone className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-bold">{t('menu.downloadApp')}</span>
                <span className="text-sm text-muted-foreground">{t('menu.downloadAppHint')}</span>
              </span>
              <Download className="ml-auto size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </a>
          </div>

          <section aria-labelledby="menu-display-settings" className="flex flex-col pt-4">
            <h3
              id="menu-display-settings"
              className="px-4 pb-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground"
            >
              {t('header.settings')}
            </h3>
            <ul className="flex flex-col">
              {settingsRows.map((row) => (
                <li key={row.label} className="mx-2 flex h-11 items-center justify-between gap-3 rounded-lg pl-3 pr-1">
                  <span className="text-[15px] font-bold">{row.label}</span>
                  {row.control}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </dialog>
    </>
  )
}
