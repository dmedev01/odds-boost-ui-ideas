import Link from 'next/link'
import { cn } from '@/lib/utils'

export interface ReviewParams {
  brand: string
  scheme: string
  form: string
  lang: string
  state: string
}

type Option = { id: string; label: string }

function href(base: string, params: ReviewParams, patch: Partial<ReviewParams>) {
  return `${base}?${new URLSearchParams({ ...params, ...patch } as Record<string, string>).toString()}`
}

function Group({ name, param, options, params, base }: { name: string; param: keyof ReviewParams; options: Option[]; params: ReviewParams; base: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-extrabold text-muted-foreground">{name}</p>
      <ul className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = params[param] === o.id
          return (
            <li key={o.id}>
              <Link
                href={href(base, params, { [param]: o.id })}
                scroll={false}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-8 items-center rounded-full px-3 text-xs font-bold ring-1',
                  active ? 'bg-primary text-primary-foreground ring-primary' : 'bg-surface-2 text-foreground/80 ring-border hover:ring-primary',
                )}
              >
                {o.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function ReviewControls({
  base,
  params,
  groups,
  summary,
}: {
  base: string
  params: ReviewParams
  groups: { name: string; param: keyof ReviewParams; options: Option[] }[]
  summary: string
}) {
  return (
    <details className="group rounded-xl bg-surface ring-1 ring-border" open>
      <summary className="flex h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 text-xs font-bold">
        <span className="truncate text-muted-foreground">
          {'Design review · '}
          <span className="text-foreground">{summary}</span>
        </span>
        <span className="shrink-0 text-primary group-open:hidden">{'Options ▾'}</span>
        <span className="hidden shrink-0 text-primary group-open:inline">{'Close ▴'}</span>
      </summary>
      <nav aria-label="Review options" className="flex flex-col gap-3 px-3 pb-3">
        {groups.map((g) => (
          <Group key={g.param} {...g} params={params} base={base} />
        ))}
      </nav>
    </details>
  )
}
