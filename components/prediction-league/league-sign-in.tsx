import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const withNext = (path: string, next: string) => `${path}?next=${encodeURIComponent(next)}`

export function LeagueSignInCard({
  title = 'Log in to play',
  body = 'Your answers, points and ranking are saved to your account. Playing is free: no stake and no odds.',
  next = '/prediction-league?tab=predict',
  tone = 'brand',
}: {
  title?: string
  body?: string
  next?: string
  tone?: 'brand' | 'surface'
}) {
  const brand = tone === 'brand'
  return (
    <section
      aria-label={title}
      className={cn('flex flex-col gap-3 rounded-xl p-4 md:p-5', brand ? 'bg-brand text-on-brand' : 'bg-surface')}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-black leading-tight">{title}</h2>
        <p className={cn('text-pretty text-sm leading-relaxed', brand ? 'opacity-85' : 'text-muted-foreground')}>{body}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link href={withNext('/sign-in', next)} className={buttonVariants({ className: 'h-11 font-extrabold' })}>
          Log in
        </Link>
        <Link
          href={withNext('/sign-up', next)}
          className={buttonVariants({
            variant: 'outline',
            className: cn('h-11 font-extrabold', brand && 'border-on-brand/40 bg-transparent text-on-brand hover:bg-on-brand/10'),
          })}
        >
          Join free
        </Link>
      </div>
    </section>
  )
}
