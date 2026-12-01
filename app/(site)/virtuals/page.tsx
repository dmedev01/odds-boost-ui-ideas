import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PromoSlot } from '@/components/site/promo-slot'
import { VirtualsLobby } from '@/components/virtuals/virtuals-lobby'
import { getProvider, parseVirtualType } from '@/lib/data/virtuals'
import { getSession } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'Virtuals & crash games' }

export default async function VirtualsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!isProductEnabled('virtuals')) notFound()
  const [params, session] = await Promise.all([searchParams, getSession()])
  const providerParam = typeof params.provider === 'string' && getProvider(params.provider) ? params.provider : null
  const query = typeof params.q === 'string' ? params.q.slice(0, 60) : ''

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-black">Virtuals</h1>
      <VirtualsLobby
        guest={!session?.user}
        initialType={parseVirtualType(params.type)}
        initialProvider={providerParam}
        initialQuery={query}
      />
      <PromoSlot placement="virtuals" />
      <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
        21+ · Results are random and decided by the provider · Play responsibly
      </p>
    </div>
  )
}
