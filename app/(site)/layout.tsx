import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { AgeNotice } from '@/components/age/age-notice'
import { SlipRail } from '@/components/betslip/slip-rail'
import { AGE_COOKIE, MIN_AGE } from '@/lib/age'
import { BetSlipProvider } from '@/components/betslip/betslip-provider'
import { LITE_COOKIE, LiteModeProvider } from '@/components/lite/lite-mode'
import { LiveClockProvider } from '@/components/live/live-clock'
import { MobileNav } from '@/components/site/mobile-nav'
import { JACKPOT_EVENTS } from '@/lib/data/jackpot'
import { BOOST_EVENTS } from '@/lib/data/sports'
import { isProductEnabled } from '@/lib/site-config'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { MaintenanceNotice } from '@/components/site/maintenance-notice'
import { MaintenanceProvider } from '@/components/site/maintenance-provider'
import { getMaintenance, maintenancePhase } from '@/lib/maintenance'
import { SidebarSwitch } from '@/components/site/sidebar-switch'
import { SportsRail, SportsSidebar } from '@/components/site/sports-sidebar'
import { I18nProvider } from '@/components/i18n/i18n-provider'
import { currentBucket } from '@/lib/data/live'
import { getLocale } from '@/lib/i18n/server'
import { getSession } from '@/lib/session'
import { ensureWallet, getLimitStatus } from '@/lib/wallet'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  const userId = session?.user?.id
  const [wallet, limitStatus, cookieStore, locale] = await Promise.all([
    userId ? ensureWallet(userId) : null,
    userId ? getLimitStatus(userId) : null,
    cookies(),
    getLocale(),
  ])
  const lite = cookieStore.get(LITE_COOKIE)?.value === '1'
  const maintenance = getMaintenance()
  const maintenancePhaseNow = maintenancePhase(maintenance)
  const ageConfirmed = Boolean(userId) || cookieStore.get(AGE_COOKIE)?.value === String(MIN_AGE)

  return (
    <I18nProvider locale={locale}>
    <MaintenanceProvider value={maintenance}>
    <LiteModeProvider initialLite={lite}>
      <LiveClockProvider initialBucket={currentBucket()}>
        <BetSlipProvider
          isAuthed={Boolean(userId)}
          balance={wallet ? Number(wallet.balance) : null}
          limitStatus={limitStatus ? { limit: limitStatus.limit, staked: limitStatus.staked } : null}
        >
          <Suspense>
            <SiteHeader
              user={session?.user ? { name: session.user.name } : null}
              balance={wallet ? Number(wallet.balance) : null}
            />
          </Suspense>
          {maintenance && maintenancePhaseNow && <MaintenanceNotice maintenance={maintenance} phase={maintenancePhaseNow} />}
          <div className="mx-auto flex max-w-[1440px] gap-4 px-3 pt-2 pb-4 lg:px-4 lg:pt-4">
            <SidebarSwitch
              full={<SportsSidebar className="hidden w-56 shrink-0 lg:flex" />}
              compact={<SportsRail className="hidden w-14 shrink-0 lg:flex" />}
            />
            <main className="min-w-0 flex-1">{children}</main>
            <SlipRail />
          </div>
          <SiteFooter />
          <Suspense>
            <MobileNav
              jackpotActive={isProductEnabled('jackpot') && JACKPOT_EVENTS.length > 0}
              boostCount={BOOST_EVENTS.length}
            />
          </Suspense>
          <Suspense>
            <AgeNotice confirmed={ageConfirmed} />
          </Suspense>
        </BetSlipProvider>
      </LiveClockProvider>
    </LiteModeProvider>
    </MaintenanceProvider>
    </I18nProvider>
  )
}
