import { requireUser } from '@/lib/server-session'
import { SessionBoundary } from '@/app/session-boundary'
import { AppLayout } from '@/app/layout/app-layout'
export async function ProtectedScreen({
  children,
  permission,
  path,
  allowInitial = false,
}: {
  children: React.ReactNode
  permission?: string
  path: string
  allowInitial?: boolean
}) {
  const user = await requireUser(permission, allowInitial, path)
  return (
    <SessionBoundary user={user}>
      <AppLayout>{children}</AppLayout>
    </SessionBoundary>
  )
}
