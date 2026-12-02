import { Banknote, ChevronDown, KeyRound, Ticket, UserPlus, Wallet, type LucideIcon } from 'lucide-react'
import { PrimaryButton } from '@/components/v4/ui-states'
import type { Guide, GuideCopy, GuideId } from '@/lib/data/guides'

const ICONS: Record<GuideId, LucideIcon> = {
  account: UserPlus,
  password: KeyRound,
  deposit: Wallet,
  bet: Ticket,
  withdraw: Banknote,
}

export function GuideCard({ guide, copy, open }: { guide: Guide; copy: GuideCopy; open: boolean }) {
  const Icon = ICONS[guide.id]
  return (
    <details id={guide.id} open={open} className="group scroll-mt-20 rounded-xl bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-3 hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground">
          <Icon aria-hidden className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-extrabold">{copy.title}</span>
          <span className="text-xs leading-relaxed text-muted-foreground">{copy.summary}</span>
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        <ol className="flex flex-col gap-3">
          {copy.steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-black">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        {copy.tip && (
          <p className="rounded-lg bg-surface-2 p-3 text-sm leading-relaxed text-muted-foreground">{copy.tip}</p>
        )}
        <div className="flex">
          <PrimaryButton href={guide.href}>{copy.cta}</PrimaryButton>
        </div>
      </div>
    </details>
  )
}
