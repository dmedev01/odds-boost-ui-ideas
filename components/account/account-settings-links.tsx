import Link from 'next/link'
import { ChevronRight, Gift, KeyRound, ShieldCheck, UserRound } from 'lucide-react'
import { InstallAppButton } from '@/components/pwa/install-app'

const SETTINGS = [
  { href: '/account/profile', label: 'Edit profile', hint: 'Name, contact details and ID', icon: UserRound },
  { href: '/account/password', label: 'Change password', hint: 'Update the password you log in with', icon: KeyRound },
  { href: '/account/bonuses', label: 'My bonuses', hint: 'Active bonuses, free bets and history', icon: Gift },
  {
    href: '/account/responsible-gaming',
    label: 'Gambling limits',
    hint: 'Deposit and loss limits, take a break or self-exclude',
    icon: ShieldCheck,
  },
]

export function AccountSettingsLinks() {
  return (
    <section aria-labelledby="account-settings" className="flex flex-col gap-2 lg:max-w-md">
      <h2 id="account-settings" className="text-lg font-black">
        Account settings
      </h2>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl bg-surface">
        {SETTINGS.map(({ href, label, hint, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface/70">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-extrabold">{label}</span>
                <span className="text-pretty text-sm leading-relaxed text-muted-foreground">{hint}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
        <li className="empty:hidden">
          <InstallAppButton variant="row" />
        </li>
      </ul>
    </section>
  )
}
