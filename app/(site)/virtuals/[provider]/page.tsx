import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { ProviderMark, TitleTile } from '@/components/virtuals/title-tile'
import { VIRTUAL_PROVIDERS, VIRTUAL_TYPES, getProvider, getProviderTitles, parseVirtualType } from '@/lib/data/virtuals'
import { getSession } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'
import { cn } from '@/lib/utils'

type Props = {
  params: Promise<{ provider: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { provider } = await params
  return { title: `${getProvider(provider)?.name ?? 'Virtuals'} · Virtuals` }
}

export default async function ProviderPage({ params, searchParams }: Props) {
  if (!isProductEnabled('virtuals')) notFound()
  const [{ provider: slug }, query, session] = await Promise.all([params, searchParams, getSession()])
  const provider = getProvider(slug)
  if (!provider) redirect('/virtuals')

  const type = parseVirtualType(query.type)
  const all = getProviderTitles(provider.slug)
  const shown = type ? all.filter((t) => t.type === type) : all
  const chips = [
    { id: null, label: 'All', count: all.length },
    ...VIRTUAL_TYPES.map((t) => ({ id: t.id, label: t.label, count: all.filter((g) => g.type === t.id).length })),
  ]
  const others = VIRTUAL_PROVIDERS.filter((p) => p.slug !== provider.slug)

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-bold text-muted-foreground">
        <Link href="/virtuals" className="hover:text-foreground">
          Virtuals
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span aria-current="page" className="text-foreground">
          {provider.name}
        </span>
      </nav>

      <header className="flex items-center gap-3">
        <ProviderMark initials={provider.initials} className="size-10 text-sm" />
        <h1 className="text-2xl font-black">{provider.name}</h1>
      </header>

      <div role="group" aria-label="Game type" className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <Link
            key={chip.label}
            href={chip.id ? `/virtuals/${provider.slug}?type=${chip.id}` : `/virtuals/${provider.slug}`}
            aria-current={type === chip.id ? 'true' : undefined}
            replace
            scroll={false}
            className={cn(
              'flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition-colors',
              type === chip.id ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface ring-border hover:ring-primary',
            )}
          >
            {chip.label}
            <span className="tabular-nums opacity-75">{chip.count}</span>
          </Link>
        ))}
      </div>

      {shown.length ? (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-5">
          {shown.map((t) => (
            <li key={t.slug}>
              <TitleTile title={t} guest={!session?.user} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-surface p-6 text-center text-sm font-bold text-muted-foreground">
          {provider.name} has no games of this type.
        </p>
      )}

      <section aria-labelledby="other-providers" className="flex flex-col gap-2.5">
        <h2 id="other-providers" className="text-base font-black">
          Other providers
        </h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/virtuals/${p.slug}`}
                className="flex items-center gap-2 rounded-xl bg-surface py-1.5 pl-1.5 pr-3 text-sm font-extrabold ring-1 ring-border hover:ring-primary"
              >
                <ProviderMark initials={p.initials} className="size-7" />
                {p.name}
                <span className="text-xs tabular-nums text-muted-foreground">{getProviderTitles(p.slug).length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
