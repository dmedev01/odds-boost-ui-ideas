'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { Gift, LogOut, Menu, ShieldCheck, UserRound, UsersRound, Wallet, X } from 'lucide-react'
import { isHrefEnabled } from '@/lib/site-config'
import { LanguageToggle, useI18n } from '@/components/i18n/i18n-provider'
import { InstallAppButton } from '@/components/pwa/install-app'
import { DataSaverToggle } from '@/components/lite/lite-mode'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import { getMenuGroups, isActive } from './nav-items'
import { useFocus } from './focus-provider'
import { NewBadge } from './new-badge'
import { ThemeToggle } from './theme-toggle'

const ACCOUNT_LINKS = (
  [
    { href: '/account', labelKey: 'nav.myAccount', icon: Wallet },
    { href: '/account/bonuses', labelKey: 'nav.myBonuses', icon: Gift },
    { href: '/account/profile', labelKey: 'nav.editProfile', icon: UserRound },
    { href: '/account/responsible-gaming', labelKey: 'nav.limits', icon: ShieldCheck },
    { href: '/refer', labelKey: 'nav.referFriend', icon: UsersRound },
  ] as const
).filter((l) => isHrefEnabled(l.href))

export function MenuDrawer({ className, signedIn = false }: { className?: string; signedIn?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const MENU_GROUPS = getMenuGroups(useFocus())
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const router = useRouter()
  const { t } = useI18n()
  const [signingOut, setSigningOut] = useState(false)

  const logOut = async () => {
    setSigningOut(true)
    try {
      await authClient.signOut()
      dialogRef.current?.close()
      router.push('/')
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  const open = () => {
    dialogRef.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
  }
  const close = () => dialogRef.current?.close()

  const settingsRows = [
    { label: t('header.language'), control: <LanguageToggle segmented /> },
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
          <div className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-surface pl-4 pr-2">
            <h2 id="site-menu-title" className="mr-auto text-base font-extrabold">
              {t('nav.menu')}
            </h2>
            <InstallAppButton variant="pill" />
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
            {signedIn && (
              <section aria-labelledby="menu-account" className="flex flex-col pt-4">
                <h3
                  id="menu-account"
                  className="px-4 pb-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground"
                >
                  {t('nav.account')}
                </h3>
                <ul className="flex flex-col">
                  {ACCOUNT_LINKS.map(({ href, labelKey, icon: Icon }) => {
                    const active = pathname === href
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={close}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'relative mx-2 flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-bold hover:bg-surface-2',
                            active &&
                              'bg-surface-2 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-primary',
                          )}
                        >
                          <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                          {t(labelKey)}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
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

          {signedIn && (
            <div className="mt-4 border-t border-border px-2 pt-4">
              <button
                type="button"
                onClick={logOut}
                disabled={signingOut}
                className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-bold text-foreground hover:bg-surface-2 disabled:opacity-60"
              >
                <LogOut className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
