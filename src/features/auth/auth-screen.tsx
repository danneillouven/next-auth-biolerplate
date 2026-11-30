'use client'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import {
  login,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  changePassword,
} from '@/api/endpoints/auth.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoginBackdrop } from '@/features/auth/components/login-backdrop'
import { useAuthStore } from '@/store/auth.store'
import { landing, safeReturn, canEnter } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
import { AppLink, useNavigation } from '@/app/navigation'
type Kind =
  | 'login'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'change-password'
const titles: Record<Kind, string> = {
  login: 'Sign in',
  'forgot-password': 'Forgot your password?',
  'reset-password': 'Reset password',
  'verify-email': 'Verify your email',
  'change-password': 'Change password',
}
export default function AuthScreen({ kind }: { kind: Kind }) {
  const navigation = useNavigation()
  const client = useQueryClient()
  const actor = useAuthStore((s) => s.user)
  const params = new URLSearchParams(navigation.search)
  const token = params.get('token') ?? ''
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [current, setCurrent] = useState('')
  const [show, setShow] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [complete, setComplete] = useState(false)
  const mutation = useMutation({
    mutationFn: async () => {
      if (kind === 'login') {
        const session = await login({ username: email, password })
        client.clear()
        useAuthStore.getState().setSession(session)
        const back = safeReturn(params.get('returnTo'))
        navigation.go(
          !session.user.changePassword && back && canEnter(session.user, back)
            ? back
            : landing(session.user),
          true,
        )
        return
      }
      if (kind === 'forgot-password') await forgotPassword({ email })
      if (kind === 'verify-email')
        token
          ? await verifyEmail({ token })
          : await resendVerification({ email })
      if (kind === 'reset-password' || kind === 'change-password') {
        if (password !== confirm) throw new Error('Passwords do not match')
        if (kind === 'reset-password')
          await resetPassword({ token, new_password: password })
        else
          await changePassword({
            oldPassword: current,
            newPassword: password,
            confirmPassword: confirm,
          })
        client.clear()
        useAuthStore.getState().clear()
        navigation.go('/login', true)
        toast.success('Password updated. Sign in with your new password.')
        return
      }
      setComplete(true)
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const showEmail =
    kind === 'login' ||
    kind === 'forgot-password' ||
    (kind === 'verify-email' && !token)
  const newPassword = kind === 'change-password' || kind === 'reset-password'
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted/40 p-6 md:p-10">
      <LoginBackdrop />
      <div className="relative z-10 w-full max-w-sm animate-in fade-in-0 slide-in-from-bottom-3 duration-500">
        <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-2xl shadow-black/5 sm:p-8">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              mutation.mutate()
            }}
            className="flex flex-col gap-5"
          >
            <div className="mb-2 flex flex-col items-center text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ShieldCheck className="size-6" />
              </span>
              <h1 className="mt-5 text-2xl font-semibold tracking-tight">
                {titles[kind]}
              </h1>
              <p className="mt-1.5 text-sm text-balance text-muted-foreground">
                {kind === 'login'
                  ? 'Access your account management system'
                  : kind === 'change-password' && actor?.changePassword
                    ? 'Choose a new password before continuing.'
                    : kind === 'forgot-password'
                      ? 'We will email a recovery link if the account is eligible.'
                      : kind === 'verify-email'
                        ? 'Verify your address before signing in.'
                        : 'Use a strong password to protect your account.'}
              </p>
            </div>
            {complete ? (
              <p role="status" className="text-sm">
                {kind === 'verify-email' && token
                  ? 'Your email has been verified. You can sign in.'
                  : 'If your account is eligible, an email is on its way.'}
              </p>
            ) : (
              <>
                {showEmail && (
                  <div className="space-y-2">
                    <Label htmlFor="auth-email">
                      {kind === 'login' ? 'Username' : 'Email'}
                    </Label>
                    <Input
                      required
                      id="auth-email"
                      type={kind === 'login' ? 'text' : 'email'}
                      autoComplete="username"
                      placeholder={
                        kind === 'login'
                          ? 'Email, username, or mobile'
                          : 'Enter email'
                      }
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                )}
                {kind === 'change-password' && (
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current password</Label>
                    <Input
                      required
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      value={current}
                      onChange={(event) => setCurrent(event.target.value)}
                    />
                  </div>
                )}
                {(kind === 'login' || newPassword) && (
                  <div className="space-y-2">
                    <Label htmlFor="auth-password">
                      {newPassword ? 'New password' : 'Password'}
                    </Label>
                    <div className="relative">
                      <Input
                        required
                        minLength={newPassword ? 8 : 1}
                        maxLength={128}
                        id="auth-password"
                        type={show ? 'text' : 'password'}
                        autoComplete={
                          newPassword ? 'new-password' : 'current-password'
                        }
                        className="pr-11"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-1/2 right-1 -translate-y-1/2"
                        aria-label={show ? 'Hide password' : 'Show password'}
                        onClick={() => setShow(!show)}
                      >
                        {show ? <EyeOff /> : <Eye />}
                      </Button>
                    </div>
                    {newPassword && (
                      <p className="text-xs text-muted-foreground">
                        At least 8 characters with uppercase, lowercase, a
                        number, and a symbol.
                      </p>
                    )}
                  </div>
                )}
                {newPassword && (
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm password</Label>
                    <Input
                      required
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                    />
                  </div>
                )}
                {kind === 'login' && (
                  <AppLink
                    href="/forgot-password"
                    className="text-sm font-medium underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </AppLink>
                )}
                {mutation.isError && (
                  <p role="alert" className="text-sm text-destructive">
                    {getApiErrorMessage(mutation.error)}
                  </p>
                )}
                <Button
                  size="lg"
                  type="submit"
                  disabled={
                    mutation.isPending || (kind === 'reset-password' && !token)
                  }
                >
                  {mutation.isPending
                    ? 'Please wait...'
                    : kind === 'login'
                      ? 'Login'
                      : kind === 'verify-email'
                        ? token
                          ? 'Verify email'
                          : 'Resend verification'
                        : kind === 'forgot-password'
                          ? 'Send reset link'
                          : 'Update password'}
                  <ArrowRight className="size-4" />
                </Button>
              </>
            )}
            {kind !== 'change-password' && (
              <div className="flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
                {kind !== 'login' && (
                  <AppLink href="/login" className="hover:text-foreground">
                    Back to login
                  </AppLink>
                )}
                {(kind === 'login' ||
                  (kind === 'verify-email' && Boolean(token))) && (
                  <AppLink
                    href="/verify-email"
                    className="hover:text-foreground"
                  >
                    Resend verification
                  </AppLink>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
