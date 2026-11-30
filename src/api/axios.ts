import axios from 'axios'
import { apiBaseUrl, serverSession, apiKey } from '@/app/runtime'
import { useAuthStore } from '@/store/auth.store'
import { authUserSchema, tokenResponseSchema } from '@/schema/auth.schema'
export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json', ...(apiKey ? { 'x-api-key': apiKey } : {}) },
  paramsSerializer: { indexes: null },
})
let refreshPromise: Promise<void> | null = null
let epoch = 0
export function clearSession() {
  epoch++
  useAuthStore.getState().clear()
  window.dispatchEvent(new Event('session-cleared'))
}
export function refreshSession() {
  if (refreshPromise) return refreshPromise
  const generation = epoch
  refreshPromise = api
    .post<unknown>('/auth/refresh', {})
    .then(async (response) => {
      const data = tokenResponseSchema.parse(response.data)
      const token = 'token' in data ? String(data.token) : undefined
      if (generation !== epoch) return
      if (!serverSession && token) useAuthStore.getState().setAccessToken(token)
      const user = authUserSchema.parse(
        (await api.get<unknown>('/auth/check')).data,
      )
      if (generation === epoch)
        useAuthStore
          .getState()
          .setSession({ user, ...(token ? { access_token: token } : {}) })
    })
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (!serverSession && token)
    config.headers.set('Authorization', `Bearer ${token}`)
  return config
})
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config
    const url = config?.url ?? ''
    const excluded = [
      '/auth/login',
      '/auth/refresh',
      '/auth/logout',
      '/auth/change-password',
      '/auth/check',
      '/auth/password',
      '/auth/verify-email',
      '/auth/verification-email',
    ].some((path) => url.startsWith(path))
    if (
      error.response?.status === 403 &&
      error.response?.data?.code === 'password_change_required'
    )
      window.location.assign('/change-password')
    if (
      error.response?.status === 401 &&
      config &&
      !config._retry &&
      !excluded &&
      (!useAuthStore.getState().ready || useAuthStore.getState().user)
    ) {
      config._retry = true
      try {
        await refreshSession()
        return await api(config)
      } catch (refreshError) {
        if (
          axios.isAxiosError(refreshError) &&
          [401, 403].includes(refreshError.response?.status ?? 0)
        ) {
          const active = useAuthStore.getState().user
          clearSession()
          if (active) window.location.assign('/login')
        }
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  },
)
