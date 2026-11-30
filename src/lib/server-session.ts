import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { checkSchema } from '@/schema/auth.schema'
import { landing, can } from '@/lib/permissions'
export const accessCookie = 'next_access_token'
export const refreshCookie = 'next_refresh_token'
export function apiUrl(path: string) {
  const base = process.env.API_BASE_URL || 'http://127.0.0.1:3001/api'
  const url = new URL(base)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw new Error('Invalid API_BASE_URL')
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}
export async function verifiedUser() {
  const token = (await cookies()).get(accessCookie)?.value
  if (!token) return null
  const response = await fetch(apiUrl('auth/check'), {
    headers: { Authorization: `Bearer ${token}`, ...(process.env.API_KEY ? { 'x-api-key': process.env.API_KEY } : {}) },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  if ([401, 403].includes(response.status)) return null
  if (!response.ok)
    throw new Error('Authentication service unavailable. Please retry.')
  const user = checkSchema.parse(await response.json())
  return user.loggedIn ? user : null
}
export async function requireUser(
  permission?: string,
  allowInitial = false,
  returnTo = '/',
) {
  const user = await verifiedUser()
  if (!user) {
    const refresh = (await cookies()).has(refreshCookie)
    redirect(
      `${refresh ? '/session' : '/login'}?returnTo=${encodeURIComponent(returnTo)}`,
    )
  }
  if (user.changePassword && !allowInitial) redirect('/change-password')
  if (permission && !can(user, permission)) redirect(landing(user))
  return user
}
