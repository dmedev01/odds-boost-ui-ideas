'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronRight, Download, EllipsisVertical, Share, SquarePlus, Smartphone, X } from 'lucide-react'
import { useI18n } from '@/components/i18n/i18n-provider'
import { useInstallApp } from '@/lib/pwa/install'
import type { DictKey } from '@/lib/i18n/dictionaries'
import { cn } from '@/lib/utils'

const IOS_STEPS: { icon: typeof Share; key: DictKey }[] = [
  { icon: Share, key: 'app.iosStep1' },
  { icon: SquarePlus, key: 'app.iosStep2' },
  { icon: Smartphone, key: 'app.iosStep3' },
]

const ANDROID_STEPS: { icon: typeof Share; key: DictKey }[] = [
  { icon: EllipsisVertical, key: 'app.androidStep1' },
  { icon: Download, key: 'app.androidStep2' },
  { icon: Smartphone, key: 'app.androidStep3' },
]

/**
 * "Get the app" entry point. Chrome-based browsers get their one-tap install dialog;
 * iPhone (and any browser without that dialog) gets step-by-step instructions.
 * Hidden once WandaBet is running from the home screen.
 */
export function InstallAppButton({ variant }: { variant: 'pill' | 'row' }) {
  const { t } = useI18n()
  const { platform, canPrompt, prompt } = useInstallApp()
  const sheetRef = useRef<HTMLDialogElement>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  if (platform === 'installed') return null

  const onClick = async () => {
    if (canPrompt && (await prompt())) return
    setSheetOpen(true)
  }
  const close = () => sheetRef.current?.close()
  const steps = platform === 'ios' ? IOS_STEPS : ANDROID_STEPS

  return (
    <>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={onClick}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-sm font-extrabold hover:bg-surface-2/70"
        >
          <Download className="size-4 text-primary" aria-hidden="true" />
          {t('app.get')}
        </button>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface/70"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand">
            <Smartphone className="size-5" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-extrabold">{t('app.cardTitle')}</span>
            <span className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('app.cardHint')}</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      )}

      {sheetOpen &&
        createPortal(
          <dialog
            ref={(el) => {
              sheetRef.current = el
              if (el && !el.open) el.showModal()
            }}
            onClose={() => setSheetOpen(false)}
            aria-labelledby="install-app-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) close()
            }}
            className={cn(
              'mx-auto mb-0 mt-auto w-full max-w-md rounded-t-2xl bg-surface p-0 text-foreground backdrop:bg-black/60',
              'sm:mb-auto sm:rounded-2xl',
            )}
          >
            <div className="flex flex-col gap-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-xl font-black">
                    W
                  </span>
                  <h2 id="install-app-title" className="text-lg font-black">
                    {t('app.installTitle')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label={t('app.close')}
                  className="-mr-2 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-surface-2"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('app.installIntro')}</p>

              <ol className="flex flex-col gap-2">
                {steps.map(({ icon: Icon, key }, index) => (
                  <li key={key} className="flex items-center gap-3 rounded-xl bg-surface-2 p-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black">
                      {index + 1}
                    </span>
                    <span className="flex-1 text-pretty text-sm font-semibold leading-relaxed">{t(key)}</span>
                    <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </li>
                ))}
              </ol>

              {platform === 'ios' && (
                <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{t('app.iosNote')}</p>
              )}

              <button
                type="button"
                onClick={close}
                className="h-11 rounded-lg bg-primary text-sm font-extrabold hover:bg-primary/90"
              >
                {t('app.gotIt')}
              </button>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  )
}
