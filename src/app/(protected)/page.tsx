import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/server-session'
import { landing } from '@/lib/permissions'
export default async function Page() {
  redirect(landing(await requireUser(undefined, true)))
}
