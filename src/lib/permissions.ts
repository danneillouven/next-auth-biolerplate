import type { AuthUser } from '@/schema/auth.schema'
export function can(user: AuthUser | null, permission: string) {
  return Boolean(
    user && (user.isAdmin || user.permissions.includes(permission)),
  )
}
export function landing(user: AuthUser) {
  return user.changePassword
    ? '/change-password'
    : can(user, 'users.read')
      ? '/users'
      : can(user, 'permissions.read')
        ? '/permissions'
        : '/forbidden'
}
export function safeReturn(value: string | null | undefined) {
  return value &&
    /^\/(?!\/)/.test(value) &&
    !/[\\\r\n]/.test(value) &&
    !value.startsWith('/login') &&
    !value.startsWith('/session')
    ? value
    : undefined
}
export function canEnter(user: AuthUser, path: string) {
  return path.startsWith('/users')
    ? can(user, 'users.read')
    : path.startsWith('/permissions')
      ? can(user, 'permissions.read')
      : true
}
