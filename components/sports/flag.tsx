import * as Flags from 'country-flag-icons/react/3x2'
import type { ComponentType, SVGProps } from 'react'
import { cn } from '@/lib/utils'

const FLAGS = Flags as unknown as Record<string, ComponentType<SVGProps<SVGSVGElement>>>

/** Decorative flag next to a name that already says the team or country. Server-only so the SVG set stays out of the client bundle. */
export function Flag({ code, className }: { code?: string; className?: string }) {
  if (!code) return null
  const Svg = FLAGS[code] ?? FLAGS[code.replace('-', '_')]
  if (!Svg) return null
  return (
    <Svg
      aria-hidden="true"
      focusable="false"
      className={cn('h-3 w-[18px] shrink-0 rounded-[2px] ring-1 ring-border', className)}
    />
  )
}
