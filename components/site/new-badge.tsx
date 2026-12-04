'use client'

import { useI18n } from '@/components/i18n/i18n-provider'
import { cn } from '@/lib/utils'

export function NewBadge({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <span
      className={cn(
        '-ml-0.5 -translate-y-1.5 rounded-sm bg-primary px-1 text-[8px] font-extrabold uppercase leading-3 tracking-wide text-primary-foreground',
        className,
      )}
    >
      {t('nav.new')}
    </span>
  )
}
