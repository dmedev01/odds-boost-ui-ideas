import { BonusNotices } from '@/components/v4/bonus-notices'

export const metadata = { title: 'Bonus notices preview', robots: { index: false } }

export default function BonusNoticesPreview() {
  return <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-black text-balance">Bonus notices preview</h1>
      <p className="text-sm text-muted-foreground">How a player finds a bonus they earned. No pop-up. Sample data only.</p>
    </header>
    <BonusNotices />
  </div>
}
