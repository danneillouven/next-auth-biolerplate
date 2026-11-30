'use client'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { refreshSession, clearSession } from '@/api/axios'
import { useAuthStore } from '@/store/auth.store'
import { useNavigation } from '@/app/navigation'
import { safeReturn, landing, canEnter } from '@/lib/permissions'
import { Button } from '@/components/ui/button'
export default function SessionScreen() {
  const navigation = useNavigation()
  const [error, setError] = useState(false)
  const back = safeReturn(
    new URLSearchParams(navigation.search).get('returnTo'),
  )
  async function restore() {
    setError(false)
    try {
      await refreshSession()
      const user = useAuthStore.getState().user!
      navigation.go(
        !user.mustChangePassword && back && canEnter(user, back)
          ? back
          : landing(user),
        true,
      )
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        [401, 403].includes(error.response?.status ?? 0)
      ) {
        clearSession()
        navigation.go(
          `/login${back ? `?returnTo=${encodeURIComponent(back)}` : ''}`,
          true,
        )
      } else setError(true)
    }
  }
  useEffect(() => {
    void restore()
  }, [])
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <p role="status">
        {error
          ? 'The API is unavailable. Your session has been kept.'
          : 'Restoring session...'}
      </p>
      {error && <Button onClick={() => void restore()}>Retry</Button>}
    </main>
  )
}
