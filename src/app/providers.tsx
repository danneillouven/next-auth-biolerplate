'use client'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import { currentUser } from '@/api/endpoints/auth.api'
import { useAuthStore } from '@/store/auth.store'
function SessionObserver() {
  const actor = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const query = useQuery({
    queryKey: ['auth-me'],
    queryFn: currentUser,
    enabled: Boolean(actor),
    staleTime: 10000,
    refetchInterval: 60000,
    retry: false,
  })
  useEffect(() => {
    if (query.data) setUser(query.data)
  }, [query.data, setUser])
  const client = useQueryClient()
  useEffect(() => {
    const clear = () => client.clear()
    window.addEventListener('session-cleared', clear)
    return () => window.removeEventListener('session-cleared', clear)
  }, [client])
  return null
}
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 10000 },
          mutations: { retry: false },
        },
      }),
  )
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <SessionObserver />
        {children}
        <Toaster position="top-center" richColors />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
