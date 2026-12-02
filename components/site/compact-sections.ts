const COMPACT_SECTIONS = ['/virtuals']

export function isCompactSection(pathname: string) {
  return COMPACT_SECTIONS.some((section) => pathname === section || pathname.startsWith(`${section}/`))
}
