import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ full = false }: { full?: boolean }) {
  return (
    <Link href="/" className="flex w-fit items-center gap-1.5 text-xl font-black italic tracking-tight" aria-label="WandaBet home">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-base text-primary-foreground not-italic">W</span>
      <span className={cn(!full && 'hidden min-[420px]:inline')}>
        wanda<span className="text-primary">bet</span>
      </span>
    </Link>
  )
}
