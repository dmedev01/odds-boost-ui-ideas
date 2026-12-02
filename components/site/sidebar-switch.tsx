'use client'

import { usePathname } from 'next/navigation'
import { isCompactSection } from './compact-sections'

export function SidebarSwitch({ full, compact }: { full: React.ReactNode; compact: React.ReactNode }) {
  const pathname = usePathname()
  return isCompactSection(pathname) ? compact : full
}
