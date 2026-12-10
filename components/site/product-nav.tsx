'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { cn } from '@/lib/utils'
import { getProductNav, isActive, type NavItem } from './nav-items'
import { useFocus } from './focus-provider'
import { NewBadge } from './new-badge'

const ITEM_CLASS =
  'relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-sm font-bold text-white/80 transition-colors hover:text-white'
const ACTIVE_CLASS =
  'text-white after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-primary'

function ItemContent({ item, label }: { item: NavItem; label: string }) {
  const Icon = item.icon
  return (
    <>
      <Icon className={cn('size-4 shrink-0', item.labelKey === 'nav.boosts' && 'text-primary')} aria-hidden="true" />
      {label}
      {item.labelKey === 'nav.live' && <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />}
      {item.isNew && <NewBadge />}
    </>
  )
}

export function ProductNav() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const { t } = useI18n()
  const PRODUCT_NAV = getProductNav(useFocus())
  const rowRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLUListElement>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [visibleCount, setVisibleCount] = useState(PRODUCT_NAV.length)
  const [open, setOpen] = useState(false)
  const menuId = useId()

  // Measures every item off-screen and shows as many as fit; the rest go under "More".
  useLayoutEffect(() => {
    const row = rowRef.current
    const measure = measureRef.current
    if (!row || !measure) return
    const fit = () => {
      const widths = [...measure.children].map((el) => el.getBoundingClientRect().width)
      const moreWidth = widths.pop() ?? 0
      const available = row.clientWidth
      if (widths.reduce((sum, w) => sum + w, 0) <= available) {
        setVisibleCount(widths.length)
        return
      }
      let used = moreWidth
      let count = 0
      while (count < widths.length && used + widths[count] <= available) used += widths[count++]
      setVisibleCount(count)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(row)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname, search])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const visible = PRODUCT_NAV.slice(0, visibleCount)
  const overflow = PRODUCT_NAV.slice(visibleCount)
  const overflowActive = overflow.some((item) => isActive(item, pathname, search))

  return (
    <nav aria-label="Products" className="mx-auto max-w-[1440px] px-1 lg:px-2">
      <div ref={rowRef} className="relative flex">
        <ul className="flex min-w-0 overflow-hidden">
          {visible.map((item) => {
            const active = isActive(item, pathname, search)
            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(ITEM_CLASS, active && ACTIVE_CLASS)}
                >
                  <ItemContent item={item} label={t(item.labelKey)} />
                </Link>
              </li>
            )
          })}
        </ul>

        {overflow.length > 0 && (
          <div ref={moreRef} className="relative shrink-0">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((o) => !o)}
              className={cn(ITEM_CLASS, (open || overflowActive) && 'text-white', overflowActive && ACTIVE_CLASS)}
            >
              {t('nav.more')}
              <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
            </button>
            {/* Theme colours via var(): the light-mode rule for purple panels turns .text-foreground white inside .bg-brand. */}
            {open && (
              <ul
                id={menuId}
                className="absolute right-0 top-full z-50 mt-1 flex w-64 flex-col rounded-xl border border-border bg-surface py-1.5 text-[color:var(--foreground)] shadow-xl shadow-black/30"
              >
                {overflow.map((item) => {
                  const active = isActive(item, pathname, search)
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'relative mx-1.5 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-bold hover:bg-surface-2',
                          active &&
                            'bg-surface-2 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-primary',
                        )}
                      >
                        <Icon
                          className={cn(
                            'size-4 shrink-0',
                            item.labelKey === 'nav.boosts' ? 'text-primary' : 'text-[color:var(--muted-foreground)]',
                          )}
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
            )}
          </div>
        )}

        <ul ref={measureRef} aria-hidden="true" inert className="pointer-events-none invisible absolute left-0 top-0 flex w-max">
          {PRODUCT_NAV.map((item) => (
            <li key={item.href} className={ITEM_CLASS}>
              <ItemContent item={item} label={t(item.labelKey)} />
            </li>
          ))}
          <li className={ITEM_CLASS}>
            {t('nav.more')}
            <ChevronDown className="size-4" aria-hidden="true" />
          </li>
        </ul>
      </div>
    </nav>
  )
}
