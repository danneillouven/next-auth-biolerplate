import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import AuthScreen from '@/features/auth/auth-screen'
import { verifiedUser, refreshCookie } from '@/lib/server-session'
import { landing } from '@/lib/permissions'
export default async function Page() {
  const user = await verifiedUser()
  if (user) redirect(landing(user))
  if ((await cookies()).has(refreshCookie)) redirect('/session')
  return <AuthScreen kind="login" />
}
