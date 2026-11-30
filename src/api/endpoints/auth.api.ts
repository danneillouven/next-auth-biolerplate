import axios from 'axios'
import { api, clearSession, refreshSession } from '@/api/axios'
import { useAuthStore } from '@/store/auth.store'
import { serverSession } from '@/app/runtime'
import {
  acceptedSchema,
  termsPolicyResponseSchema,
  authUserSchema,
  checkSchema,
  tokenResponseSchema,
  messageSchema,
  temporaryPasswordSchema,
  loginSchema,
  emailSchema,
  tokenSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '@/schema/auth.schema'
import { idSchema } from '@/schema/permissions.schema'
import type { z } from 'zod'
export async function login(input: z.input<typeof loginSchema>) {
  const response = tokenResponseSchema.parse(
    (await api.post<unknown>('/auth/login', loginSchema.parse(input))).data,
  )
  const accessToken = 'token' in response ? String(response.token) : undefined
  if (!serverSession && accessToken)
    useAuthStore.getState().setAccessToken(accessToken)
  const user = authUserSchema.parse(
    (await api.get<unknown>('/auth/check')).data,
  )
  return { user, ...(accessToken ? { access_token: accessToken } : {}) }
}
export async function currentUser() {
  let user = checkSchema.parse((await api.get<unknown>('/auth/check')).data)
  if (!user.loggedIn) {
    try {
      await refreshSession()
    } catch (error) {
      if (
        axios.isAxiosError(error) &&
        [401, 403].includes(error.response?.status ?? 0)
      )
        clearSession()
      throw error
    }
    user = checkSchema.parse((await api.get<unknown>('/auth/check')).data)
  }
  return authUserSchema.parse(user)
}
export async function logout() {
  try {
    messageSchema.parse((await api.post<unknown>('/auth/logout', {})).data)
    clearSession()
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      [401, 403].includes(error.response?.status ?? 0)
    )
      clearSession()
    else throw error
  }
}
export async function forgotPassword(input: z.input<typeof emailSchema>) {
  acceptedSchema.parse(
    (await api.post<unknown>('/auth/password/forgot', emailSchema.parse(input)))
      .data,
  )
}
export async function resendVerification(input: z.input<typeof emailSchema>) {
  acceptedSchema.parse(
    (
      await api.post<unknown>(
        '/auth/verification-email',
        emailSchema.parse(input),
      )
    ).data,
  )
}
export async function verifyEmail(input: z.input<typeof tokenSchema>) {
  await api.post<unknown>('/auth/verify-email', tokenSchema.parse(input))
}
export async function resetPassword(
  input: z.input<typeof resetPasswordSchema>,
) {
  await api.post<unknown>(
    '/auth/password/reset',
    resetPasswordSchema.parse(input),
  )
}
export async function changePassword(
  input: z.input<typeof changePasswordSchema>,
) {
  messageSchema.parse(
    (
      await api.post<unknown>(
        '/auth/change-password',
        changePasswordSchema.parse(input),
      )
    ).data,
  )
  clearSession()
}
export async function resetUserPassword(id: string) {
  return temporaryPasswordSchema.parse(
    (await api.patch<unknown>(`/auth/reset-password/${idSchema.parse(id)}`, {}))
      .data,
  )
}

export async function acceptTermsPolicy() {
  return termsPolicyResponseSchema.parse((await api.post<unknown>('/auth/accept-terms-policy', {})).data)
}
