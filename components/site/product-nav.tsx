'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { cn } from '@/lib/utils'
import { PRODUCT_NAV, isActive, type NavItem } from './nav-items'
import { NewBadge } from './new-badge'

const ITEM_CLASS =
  'relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-sm font-bold text-white/80 transition-colors hover:text-white'
const ACTIVE_CLASS =
  'text-white after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t after:bg-primary'
// Theme colours via var(): the light-mode rule for purple panels turns .text-foreground white inside .bg-brand.
const PANEL_CLASS =
  'absolute top-full z-50 mt-1 flex flex-col rounded-xl border border-border bg-surface py-1.5 text-[color:var(--foreground)] shadow-xl shadow-black/30'
const PANEL_LINK_CLASS = 'relative mx-1.5 flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-bold hover:bg-surface-2'
const PANEL_ACTIVE_CLASS =
  'bg-surface-2 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-primary'

function ItemContent({ item, label }: { item: NavItem; label: string }) {
  const Icon = item.icon
  return (
    <>
      <Icon className={cn('size-4 shrink-0', item.labelKey === 'nav.boosts' && 'text-primary')} aria-hidden="true" />
      {label}
      {item.labelKey === 'nav.live' && <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />}
      {item.isNew && <NewBadge />}
      {item.children && <ChevronDown className="size-4" aria-hidden="true" />}
    </>
  )
}

function PanelLink({ item, label, active, onSelect }: { item: NavItem; label: string; active: boolean; onSelect: () => void }) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onSelect}
      aria-current={active ? 'page' : undefined}
      className={cn(PANEL_LINK_CLASS, active && PANEL_ACTIVE_CLASS)}
    >
      <Icon
        className={cn(
          'size-4 shrink-0',
          active || item.labelKey === 'nav.boosts' ? 'text-primary' : 'text-[color:var(--muted-foreground)]',
        )}
        aria-hidden="true"
      />
      {label}
      {item.labelKey === 'nav.live' && <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />}
      {item.isNew && <NewBadge className="ml-0 translate-y-0 px-1.5 py-0.5 text-[10px]" />}
    </Link>
  )
}

export function ProductNav() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const { t } = useI18n()
  const rowRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLUListElement>(null)
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>())
  const [visibleCount, setVisibleCount] = useState(PRODUCT_NAV.length)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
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
    setOpenMenu(null)
  }, [pathname, search])

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (e: PointerEvent) => {
      const trigger = triggerRefs.current.get(openMenu)
      if (!trigger?.parentElement?.contains(e.target as Node)) setOpenMenu(null)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      triggerRefs.current.get(openMenu)?.focus()
      setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  const close = () => setOpenMenu(null)
  const toggle = (key: string) => setOpenMenu((current) => (current === key ? null : key))
  const setTrigger = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) triggerRefs.current.set(key, el)
    else triggerRefs.current.delete(key)
  }

  const visible = PRODUCT_NAV.slice(0, visibleCount)
  const overflow = PRODUCT_NAV.slice(visibleCount)
  const overflowActive = overflow.some((item) => isActive(item, pathname, search))
  const moreKey = 'more'

  return (
    <nav aria-label="Products" className="mx-auto max-w-[1440px] px-1 lg:px-2">
      <div ref={rowRef} className="relative flex">
        <ul className="flex min-w-0">
          {visible.map((item) => {
            const active = isActive(item, pathname, search)
            if (item.children) {
              const open = openMenu === item.href
              const panelId = `${menuId}-${item.href}`
              return (
                <li key={item.href} className="relative shrink-0">
                  <button
                    ref={setTrigger(item.href)}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(item.href)}
                    className={cn(ITEM_CLASS, open && 'text-white', active && ACTIVE_CLASS, '[&>svg:last-child]:transition-transform', open && '[&>svg:last-child]:rotate-180')}
                  >
                    <ItemContent item={item} label={t(item.labelKey)} />
                  </button>
                  {open && (
                    <ul id={panelId} className={cn(PANEL_CLASS, 'left-0 w-64')}>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <PanelLink
                            item={child}
                            label={t(child.labelKey)}
                            active={isActive(child, pathname, search)}
                            onSelect={close}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            }
            return (
              <li key={item.href} className="shrink-0">
                <Link href={item.href} aria-current={active ? 'page' : undefined} className={cn(ITEM_CLASS, active && ACTIVE_CLASS)}>
                  <ItemContent item={item} label={t(item.labelKey)} />
                </Link>
              </li>
            )
          })}
        </ul>

        {overflow.length > 0 && (
          <div className="relative shrink-0">
            <button
              ref={setTrigger(moreKey)}
              type="button"
              aria-expanded={openMenu === moreKey}
              aria-controls={`${menuId}-more`}
              onClick={() => toggle(moreKey)}
              className={cn(ITEM_CLASS, (openMenu === moreKey || overflowActive) && 'text-white', overflowActive && ACTIVE_CLASS)}
            >
              {t('nav.more')}
              <ChevronDown className={cn('size-4 transition-transform', openMenu === moreKey && 'rotate-180')} aria-hidden="true" />
            </button>
            {openMenu === moreKey && (
              <ul id={`${menuId}-more`} className={cn(PANEL_CLASS, 'right-0 max-h-[70vh] w-64 overflow-y-auto')}>
                {overflow.map((item) =>
                  item.children ? (
                    <li key={item.href} className="flex flex-col">
                      <span className="flex items-center gap-1 px-4.5 pb-1 pt-2.5 text-xs font-extrabold uppercase tracking-wider text-[color:var(--muted-foreground)]">
                        {t(item.labelKey)}
                        <ChevronRight className="size-3" aria-hidden="true" />
                      </span>
                      <ul className="flex flex-col">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <PanelLink
                              item={child}
                              label={t(child.labelKey)}
                              active={isActive(child, pathname, search)}
                              onSelect={close}
                            />
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.href}>
                      <PanelLink item={item} label={t(item.labelKey)} active={isActive(item, pathname, search)} onSelect={close} />
                    </li>
                  ),
                )}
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
