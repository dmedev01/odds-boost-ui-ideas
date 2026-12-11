import { tournamentsFor } from '@/lib/sports-catalog'

export function GET(request: Request) {
  const category = new URL(request.url).searchParams.get('category') ?? ''
  const tournaments = category.length <= 120 ? tournamentsFor(category) : null
  if (!tournaments) return Response.json({ error: 'Unknown category' }, { status: 400 })
  return Response.json(tournaments)
}
