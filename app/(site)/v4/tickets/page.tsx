import Link from 'next/link'
import { TicketActions } from '@/components/v4/ticket-actions'

export const metadata = { title: 'Ticket actions preview', robots: { index: false } }

export default async function TicketReview({ searchParams }: { searchParams: Promise<{ action?: string }> }) {
  const action = (await searchParams).action === 'repeat' ? 'repeat' : 'cash-out'
  return <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
    <h1 className="text-2xl font-black">Ticket actions preview</h1>
    <nav aria-label="Ticket action" className="flex gap-2">{(['cash-out', 'repeat'] as const).map(id => <Link key={id} href={`/v4/tickets?action=${id}`} aria-current={id === action ? 'page' : undefined} className="rounded-lg bg-surface px-4 py-3 text-sm font-bold text-foreground aria-[current=page]:bg-brand">{id === 'repeat' ? 'Repeat bet' : 'Cash out'}</Link>)}</nav>
    <TicketActions key={action} action={action} />
  </div>
}
