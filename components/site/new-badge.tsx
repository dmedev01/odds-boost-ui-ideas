'use client'

import { useI18n } from '@/components/i18n/i18n-provider'
import { cn } from '@/lib/utils'

export function NewBadge({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <span
      className={cn(
        'rounded-full bg-primary px-1.5 py-px text-[10px] font-extrabold uppercase leading-4 tracking-wide text-primary-foreground',
        className,
      )}
    >
      {t('nav.new')}
    </span>
  )
}
