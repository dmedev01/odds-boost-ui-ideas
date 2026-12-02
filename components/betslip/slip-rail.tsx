'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { ChevronsLeft, Ticket } from 'lucide-react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { isCompactSection } from '@/components/site/compact-sections'
import { BetSlipPanel } from './betslip-panel'
import { useBetSlip } from './betslip-provider'
import { hasOwnTicket } from './slip-routes'

export function SlipRail() {
  const pathname = usePathname()
  const { keys } = useBetSlip()
  const { t } = useI18n()
  const [openOnPath, setOpenOnPath] = useState<string | null>(null)

  if (hasOwnTicket(pathname) || /^\/virtuals\/[^/]+\/[^/]+/.test(pathname)) return null

  const compact = isCompactSection(pathname)
  const expanded = !compact || openOnPath === pathname

  if (!expanded) {
    return (
      <div className="hidden w-14 shrink-0 xl:block">
        <div className="sticky top-[116px]">
          <button
            type="button"
            onClick={() => setOpenOnPath(pathname)}
            aria-expanded={false}
            aria-label={`${t('slip.expand')} (${keys.length})`}
            className="flex w-full flex-col items-center gap-3 rounded-xl bg-brand px-2 py-4 font-extrabold hover:bg-brand/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Ticket className="size-4" aria-hidden="true" />
            <span className="rounded-full bg-primary px-2 text-xs leading-5 text-primary-foreground">{keys.length}</span>
            <span className="rotate-180 text-sm [writing-mode:vertical-rl]">{t('slip.title')}</span>
            <ChevronsLeft className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="hidden w-80 shrink-0 xl:block">
      <div className="sticky top-[116px]">
        <BetSlipPanel onCollapse={compact ? () => setOpenOnPath(null) : undefined} />
      </div>
    </div>
  )
}
