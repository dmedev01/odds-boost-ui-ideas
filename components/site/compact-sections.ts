const COMPACT_SECTIONS = ['/virtuals', '/lotteries']

export function isCompactSection(pathname: string) {
  return COMPACT_SECTIONS.some((section) => pathname === section || pathname.startsWith(`${section}/`))
}
