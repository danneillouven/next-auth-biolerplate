import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { resetUserPassword } from '@/api/endpoints/auth.api'
import {
  setUserDisabled,
  archiveUser,
  unarchiveUser,
} from '@/api/endpoints/users.api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/status-badge'
import { PermissionPills } from '@/components/permission-pills'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuthStore } from '@/store/auth.store'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
import type { User } from '@/schema/users.schema'
export function UserDetailsDialog({
  user,
  onClose,
  onEdit,
}: {
  user: User
  onClose: () => void
  onEdit: () => void
}) {
  const actor = useAuthStore((s) => s.user)
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => setUserDisabled(user.Id, user.IsActive),
    onSuccess: async () => {
      await client.invalidateQueries()
      toast.success('User status updated')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(
    null,
  )
  const reset = useMutation({
    mutationFn: () => resetUserPassword(user.Id),
    onSuccess: (result) => {
      setTemporaryPassword(result.newPassword)
      toast.success('Password reset')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const archive = useMutation({
    mutationFn: () =>
      user.ArchivedAt ? unarchiveUser(user.Id) : archiveUser(user.Id),
    onSuccess: async () => {
      await client.invalidateQueries()
      onClose()
      toast.success(user.ArchivedAt ? 'User restored' : 'User archived')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {[user.FirstName, user.MiddleName, user.LastName]
              .filter(Boolean)
              .join(' ') || user.Email}
          </DialogTitle>
          <DialogDescription>{user.Email}</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-6">
          <StatusBadge active={user.IsActive} />
          <dl className="divide-y divide-border text-sm">
            {[
              ['Username', user.Username || '-'],
              ['Mobile', user.ContactNumber || '-'],
              ['Account level', user.SystemRole],
              ['Email verified', user.EmailVerifiedAt ? 'Yes' : 'No'],
              [
                'Initial password change',
                user.ChangePassword ? 'Required' : 'Complete',
              ],
              ['Created', new Date(user.CreatedAt).toLocaleString()],
              [
                'Last sign-in',
                user.LastSignInAt
                  ? new Date(user.LastSignInAt).toLocaleString()
                  : '-',
              ],
            ].map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <section className="space-y-3">
            <h3 className="font-medium">Roles</h3>
            <div className="flex flex-wrap gap-2">
              {user.userRoles.length
                ? user.userRoles.map((role) => (
                    <Badge key={role.RoleId} variant="secondary">
                      {role.role.Name}
                    </Badge>
                  ))
                : '-'}
            </div>
          </section>
          <section className="space-y-3">
            <h3 className="font-medium">Direct permissions</h3>
            <PermissionPills
              permissions={user.userPermissions.map((row) => row.Permission)}
            />
          </section>
          {temporaryPassword && (
            <section className="space-y-3 rounded-lg border p-4">
              <h3 className="font-medium">Temporary password</h3>
              <p className="text-sm text-muted-foreground">
                Share this securely. The user must change it at the next login.
                It will disappear when you close this dialog.
              </p>
              <code
                className="block break-all"
                data-testid="temporary-password"
              >
                {temporaryPassword}
              </code>
              <Button
                variant="outline"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(temporaryPassword)
                    .then(() => toast.success('Password copied'))
                    .catch(() => toast.error('Copy the password manually.'))
                }
              >
                Copy temporary password
              </Button>
            </section>
          )}
        </DialogBody>
        <DialogFooter>
          {!user.ArchivedAt && can(actor, 'users.update') && (
            <Button
              variant="outline"
              disabled={mutation.isPending || actor?.id === user.Id}
              onClick={() => mutation.mutate()}
            >
              {user.IsActive ? 'Disable' : 'Enable'}
            </Button>
          )}
          {can(actor, 'users.update') && (
            <>
              {!user.ArchivedAt && (
                <Button
                  variant="outline"
                  disabled={reset.isPending || actor?.id === user.Id}
                  onClick={() =>
                    window.confirm(
                      'Reset this user’s password and revoke their sessions?',
                    ) && reset.mutate()
                  }
                >
                  Reset password
                </Button>
              )}
              <Button
                variant="outline"
                disabled={archive.isPending || actor?.id === user.Id}
                onClick={() =>
                  window.confirm(
                    user.ArchivedAt
                      ? 'Restore this archived account?'
                      : 'Archive this account and revoke its sessions?',
                  ) && archive.mutate()
                }
              >
                {user.ArchivedAt ? 'Restore user' : 'Archive user'}
              </Button>
              {!user.ArchivedAt && <Button onClick={onEdit}>Edit</Button>}
            </>
          )}
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
