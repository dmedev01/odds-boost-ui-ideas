import Image from 'next/image'
import Link from 'next/link'
import { VIRTUAL_TYPES, getProvider, titleHref, type VirtualTitle } from '@/lib/data/virtuals'
import { cn } from '@/lib/utils'

export function TitleTile({ title, guest, className }: { title: VirtualTitle; guest: boolean; className?: string }) {
  const provider = getProvider(title.provider)
  const type = VIRTUAL_TYPES.find((t) => t.id === title.type)?.label
  return (
    <Link
      href={titleHref(title)}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl bg-surface ring-1 ring-border transition-colors hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand">
        <Image
          src={title.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 200px, 45vw"
          className={cn('object-cover transition-transform duration-300 group-hover:scale-105', title.slug === 'aviara' && 'hue-rotate-[120deg]')}
        />
        {guest && title.hasDemo && (
          <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-extrabold text-primary-foreground">Demo</span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 p-2.5">
        <span className="truncate text-sm font-extrabold">{title.name}</span>
        <span className="truncate text-xs font-semibold text-muted-foreground">{`${provider?.name} · ${type}`}</span>
      </div>
    </Link>
  )
}

export function ProviderMark({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-black text-foreground', className)}
    >
      {initials}
    </span>
  )
}
