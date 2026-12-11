import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronRight, Clock } from 'lucide-react'
import { BackButton, SessionTimer, ShareButton } from '@/components/virtuals/game-bar'
import { TitleTile } from '@/components/virtuals/title-tile'
import { getProvider, getProviderTitles, getTitle, titleHref, type VirtualProvider, type VirtualTitle } from '@/lib/data/virtuals'
import { formatMoney } from '@/lib/format'
import { getSession } from '@/lib/session'
import { isProductEnabled } from '@/lib/site-config'
import { ensureWallet } from '@/lib/wallet'

type Props = {
  params: Promise<{ provider: string; game: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { provider, game } = await params
  const title = getTitle(provider, game)
  return { title: title ? `${title.name} · ${getProvider(provider)?.name}` : 'Virtuals' }
}

export default async function GamePage({ params, searchParams }: Props) {
  if (!isProductEnabled('virtuals')) notFound()
  const [{ provider: providerSlug, game }, query, session] = await Promise.all([params, searchParams, getSession()])
  const provider = getProvider(providerSlug)
  if (!provider) redirect('/virtuals')

  const title = getTitle(provider.slug, game)
  const userId = session?.user?.id ?? null
  const wallet = userId ? await ensureWallet(userId) : null
  const balance = wallet ? formatMoney(wallet.balance) : null

  if (!title || !title.available) {
    return <Unavailable provider={provider} name={title?.name ?? 'This game'} exclude={title?.slug} balance={balance} />
  }

  const path = titleHref(title)
  const loginHref = `/sign-in?next=${encodeURIComponent(path)}`
  const wantsDemo = query.mode === 'demo'

  if (wantsDemo && title.hasDemo) {
    return (
      <GameShell title={title} provider={provider} path={titleHref(title, true)} tag="DEMO">
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primary/15 px-3 py-2 text-sm font-bold text-primary">
          Free demo. No real money.
          <Link href={userId ? path : loginHref} className="rounded-md bg-primary px-3 py-1.5 font-extrabold text-primary-foreground">
            Play for real
          </Link>
        </p>
        <GameFrame label="Provider demo loads here" />
        <p className="text-xs font-semibold text-muted-foreground">Demo credits are not your balance.</p>
      </GameShell>
    )
  }

  if (!userId) {
    return (
      <GameShell title={title} provider={provider} path={path} loginHref={loginHref}>
        <div className="flex flex-col items-center gap-3 rounded-xl bg-surface px-5 py-8 text-center">
          <h2 className="text-balance text-xl font-black">{title.hasDemo ? title.name : `Log in to play ${title.name}`}</h2>
          <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
            {title.hasDemo
              ? 'Log in to play with your Wandabet balance, or try the free demo first.'
              : 'This game has no free demo. After you log in, it opens straight away.'}
          </p>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Link href={loginHref} className="rounded-lg bg-primary px-4 py-3 text-sm font-extrabold text-primary-foreground">
              Log in to play
            </Link>
            {title.hasDemo ? (
              <Link href={titleHref(title, true)} className="rounded-lg bg-surface-2 px-4 py-3 text-sm font-extrabold ring-1 ring-border hover:ring-primary">
                Try free demo
              </Link>
            ) : (
              <Link href={`/sign-up?next=${encodeURIComponent(path)}`} className="rounded-lg bg-surface-2 px-4 py-3 text-sm font-extrabold ring-1 ring-border hover:ring-primary">
                Create account
              </Link>
            )}
          </div>
          {title.hasDemo && (
            <p className="max-w-xs text-pretty text-xs leading-relaxed text-muted-foreground">
              {"Demo uses play credits from the provider. You can't win or lose real money."}
            </p>
          )}
          <p className="text-xs font-semibold text-muted-foreground">
            {title.hasDemo && (
              <>
                <Link href={`/sign-up?next=${encodeURIComponent(path)}`} className="font-extrabold text-primary hover:underline">
                  Create account
                </Link>
                {' · '}
              </>
            )}
            21+ only
          </p>
        </div>
      </GameShell>
    )
  }

  return (
    <GameShell title={title} provider={provider} path={path} tag="Real money" balance={balance}>
      <GameFrame label="Provider game loads here" />
      <p className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Clock className="size-3.5" aria-hidden="true" />
          Playing for <SessionTimer />
        </span>
        <Link href="/account/responsible-gaming" className="font-extrabold text-primary hover:underline">
          {'Limits & time-out'}
        </Link>
      </p>
    </GameShell>
  )
}

function GameShell({
  title,
  provider,
  path,
  tag,
  balance,
  loginHref,
  children,
}: {
  title: VirtualTitle
  provider: VirtualProvider
  path: string
  tag?: string
  balance?: string | null
  loginHref?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <header className="flex items-center gap-1 rounded-xl bg-surface p-1">
        <BackButton />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-base font-black leading-tight">{title.name}</h1>
          <p className="flex items-center gap-1.5 truncate text-xs font-bold text-muted-foreground">
            <Link href={`/virtuals/${provider.slug}`} className="hover:text-foreground">
              {provider.name}
            </Link>
            {tag && (
              <span className={tag === 'DEMO' ? 'rounded bg-primary px-1.5 text-[10px] font-extrabold text-primary-foreground' : 'text-foreground'}>
                {tag === 'DEMO' ? 'DEMO' : `· ${tag}`}
              </span>
            )}
          </p>
        </div>
        {balance && <span className="shrink-0 text-sm font-extrabold tabular-nums">{balance}</span>}
        {loginHref && (
          <Link href={loginHref} className="shrink-0 rounded-lg px-3 py-2 text-sm font-extrabold text-primary hover:bg-surface-2">
            Log in
          </Link>
        )}
        <ShareButton title={title.name} path={path} />
      </header>
      {children}
    </div>
  )
}

function GameFrame({ label }: { label: string }) {
  return (
    <div className="flex h-[calc(100dvh-18rem-env(safe-area-inset-bottom))] min-h-72 w-full items-center justify-center rounded-xl bg-brand ring-1 ring-border lg:h-[calc(100dvh-17rem)]">
      <span className="text-sm font-bold text-foreground/70">{label}</span>
    </div>
  )
}

function Unavailable({ provider, name, exclude, balance }: { provider: VirtualProvider; name: string; exclude?: string; balance: string | null }) {
  const more = getProviderTitles(provider.slug).filter((t) => t.slug !== exclude && t.available)
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-1 rounded-xl bg-surface p-1">
        <BackButton />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-base font-black leading-tight">{name}</h1>
          <p className="truncate text-xs font-bold text-muted-foreground">{provider.name}</p>
        </div>
        {balance && <span className="shrink-0 pr-2 text-sm font-extrabold tabular-nums">{balance}</span>}
      </header>
      <div className="flex flex-col items-center gap-3 rounded-xl bg-surface px-5 py-8 text-center">
        <h2 className="text-balance text-xl font-black">{`${name} isn't available right now`}</h2>
        <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
          It may be under maintenance or no longer offered. Your balance is safe, and any bet already placed will settle.
        </p>
        <a href="" className="rounded-lg bg-surface-2 px-5 py-2.5 text-sm font-extrabold ring-1 ring-border hover:ring-primary">
          Try again
        </a>
      </div>
      {more.length > 0 && (
        <section aria-labelledby="more-games" className="flex flex-col gap-2.5">
          <header className="flex items-center justify-between">
            <h2 id="more-games" className="text-base font-black">
              More from {provider.name}
            </h2>
            <Link href={`/virtuals/${provider.slug}`} className="flex items-center text-sm font-extrabold text-primary hover:underline">
              See all
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </header>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 2xl:grid-cols-5">
            {more.map((t) => (
              <li key={t.slug}>
                <TitleTile title={t} guest={!balance} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
