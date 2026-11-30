import { create } from 'zustand'
import type { AuthUser, Session } from '@/schema/auth.schema'
import { serverSession } from '@/app/runtime'
type AuthState = {
  user: AuthUser | null
  accessToken: string | null
  ready: boolean
  setAccessToken: (token: string) => void
  setSession: (session: Session) => void
  setUser: (user: AuthUser) => void
  clear: () => void
}
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  ready: false,
  setAccessToken: (token) => set({ accessToken: token }),
  setSession: (session) => {
    if (!serverSession && !session.access_token)
      throw new Error('Missing access token')
    set({
      user: session.user,
      accessToken: session.access_token ?? null,
      ready: true,
    })
  },
  setUser: (user) => set({ user, ready: true }),
  clear: () => set({ user: null, accessToken: null, ready: true }),
}))
