'use client'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/auth.store'
import type { AuthUser } from '@/schema/auth.schema'
import { canEnter, landing } from '@/lib/permissions'
export function SessionBoundary({
  user,
  children,
}: {
  user: AuthUser
  children: ReactNode
}) {
  const current = useAuthStore((s) => s.user)
  const ready = useAuthStore(s=>s.ready)
  const router = useRouter()
  const path = usePathname()
  useEffect(() => {
    useAuthStore.getState().setUser(user)
  }, [user])
  useEffect(() => {
    if (!current) {if(ready)router.replace('/login');return}
    if (current.changePassword && path !== '/change-password')
      router.replace('/change-password')
    else if (!canEnter(current, path)) router.replace(landing(current))
  }, [current, ready, path, router])
  if (!current || current.id !== user.id)
    return (
      <p role="status" className="p-6">
        Restoring session...
      </p>
    )
  return children
}
