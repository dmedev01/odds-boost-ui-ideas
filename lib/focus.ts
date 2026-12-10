import 'server-only'
import { cookies } from 'next/headers'
import { FOCUS_COOKIE, resolveFocus } from '@/lib/site-config'

export async function getFocus() {
  return resolveFocus((await cookies()).get(FOCUS_COOKIE)?.value)
}
