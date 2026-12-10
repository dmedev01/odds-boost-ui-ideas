import { NextResponse, type NextRequest } from 'next/server'
import { FOCUS_COOKIE, parseFocus } from '@/lib/site-config'

// Design review only: /api/focus?set=virtuals (or sports, or reset) previews a client's
// homepage focus. Clients get their real focus from NEXT_PUBLIC_HOME_FOCUS.
export function GET(request: NextRequest) {
  const wanted = request.nextUrl.searchParams.get('set')
  const response = NextResponse.redirect(new URL('/', request.url))
  const focus = parseFocus(wanted)
  if (focus) {
    response.cookies.set(FOCUS_COOKIE, focus, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 })
  } else {
    response.cookies.delete(FOCUS_COOKIE)
  }
  return response
}
