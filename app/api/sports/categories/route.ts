import { categoriesFor, isSportScope } from '@/lib/sports-catalog'

export function GET(request: Request) {
  const sport = new URL(request.url).searchParams.get('sport') ?? 'all'
  if (!isSportScope(sport)) return Response.json({ error: 'Unknown sport' }, { status: 400 })
  return Response.json(categoriesFor(sport))
}
