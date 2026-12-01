import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth/auth-form'
import { safeNextPath } from '@/lib/data/virtuals'
import { getSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Join now' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const [session, { next }] = await Promise.all([getSession(), searchParams])
  const nextPath = safeNextPath(next)
  if (session?.user) redirect(nextPath ?? '/')
  return <AuthForm mode="sign-up" next={nextPath} />
}
