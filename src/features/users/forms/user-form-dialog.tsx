import { useDeferredValue, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Copy, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { createUser, updateUser } from '@/api/endpoints/users.api'
import { syncUserRoles } from '@/api/endpoints/permissions.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useRoleOptions } from '@/hooks/use-option-queries'
import { useAuthStore } from '@/store/auth.store'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
import type { User } from '@/schema/users.schema'
function generatedPassword() {
  const sets = [
    'ABCDEFGHJKLMNPQRSTUVWXYZ',
    'abcdefghijkmnopqrstuvwxyz',
    '23456789',
    '!@#$%&*?',
  ]
  function pick(chars: string) {
    const limit = 256 - (256 % chars.length)
    let byte: number
    do {
      byte = crypto.getRandomValues(new Uint8Array(1))[0]!
    } while (byte >= limit)
    return chars[byte % chars.length]!
  }
  const chars = sets.map(pick)
  while (chars.length < 20) chars.push(pick(sets.join('')))
  for (let i = chars.length - 1; i > 0; i--) {
    const bytes = crypto.getRandomValues(new Uint32Array(1))
    const j = bytes[0]! % (i + 1)
    ;[chars[i], chars[j]] = [chars[j]!, chars[i]!]
  }
  return chars.join('')
}
export function UserFormDialog({
  user,
  onClose,
}: {
  user?: User
  onClose: () => void
}) {
  const actor = useAuthStore((s) => s.user)
  const client = useQueryClient()
  const [name, setName] = useState(user?.FirstName ?? '')
  const [middleName, setMiddleName] = useState(user?.MiddleName ?? '')
  const [lastName, setLastName] = useState(user?.LastName ?? '')
  const [contactNumber, setContactNumber] = useState(user?.ContactNumber ?? '')
  const [email, setEmail] = useState(user?.Email ?? '')
  const initialAvatar = user?.ProfilePicturePath?.startsWith('https://') ? user.ProfilePicturePath : ''
  const [avatar, setAvatar] = useState(initialAvatar)
  const [level, setLevel] = useState(user?.SystemRole ?? 'user')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [roles, setRoles] = useState(
    (user?.userRoles ?? []).map((binding) => ({
      id: binding.RoleId,
      name: binding.role.Name,
      description: binding.role.Description,
    })),
  )
  const [search, setSearch] = useState('')
  const deferred = useDeferredValue(search)
  const [savedId, setSavedId] = useState<string | null>(null)
  const assign = can(actor, 'roles.read') && can(actor, 'users.update')
  const options = useRoleOptions(deferred, assign)
  const mutation = useMutation({
    mutationFn: async () => {
      let id = savedId
      if (!id) {
        const base = {
          Email: email,
          FirstName: name,
          MiddleName: middleName || null,
          LastName: lastName,
          ContactNumber: contactNumber || null,
          ...(!user || avatar !== initialAvatar ? { ProfilePicturePath: avatar || null } : {}),
          ...(password ? { Password: password } : {}),
          ...(actor?.isAdmin ? { SystemRole: level as 'admin' | 'user' } : {}),
        }
        const result = user
          ? await updateUser(user.Id, base)
          : await createUser({
              ...base,
              ProfilePicturePath: avatar || null,
              SystemRole: base.SystemRole ?? 'user',
              Password: password,
            })
        id = result.Id
        setSavedId(id)
      }
      if (assign)
        await syncUserRoles(
          id,
          roles.map((role) => role.id),
        )
    },
    onSuccess: async () => {
      await client.invalidateQueries()
      toast.success(user ? 'User updated' : 'User created')
      onClose()
    },
    onError: async (error) => {
      await client.invalidateQueries({ queryKey: ['users'] })
      toast.error(
        `${savedId ? 'User saved; role assignment failed. Retry to finish. ' : ''}${getApiErrorMessage(error)}`,
      )
    },
  })
  const dirty =
    name !== (user?.FirstName ?? '') ||
    middleName !== (user?.MiddleName ?? '') ||
    lastName !== (user?.LastName ?? '') ||
    contactNumber !== (user?.ContactNumber ?? '') ||
    email !== (user?.Email ?? '') ||
    password !== '' ||
    avatar !== initialAvatar ||
    roles.map((x) => x.id).join() !==
      (user?.userRoles ?? []).map((x) => x.RoleId).join() ||
    level !== (user?.SystemRole ?? 'user')
  function close() {
    if (
      !mutation.isPending &&
      (!dirty || window.confirm('Discard unsaved changes?'))
    )
      onClose()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{user ? 'Update User' : 'Create User'}</DialogTitle>
          <DialogDescription>
            {user
              ? 'Update basic account information.'
              : 'Create an account with a temporary password. A password change is required at first login.'}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form
            id="user-form"
            onSubmit={(event) => {
              event.preventDefault()
              mutation.mutate()
            }}
            className="space-y-5"
          >
            <fieldset
              disabled={mutation.isPending || Boolean(savedId)}
              className="space-y-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="user-name">First name</Label>
                  <Input
                    id="user-name"
                    required
                    value={name}
                    maxLength={80}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-email">Email</Label>
                  <Input
                    required
                    type="email"
                    id="user-email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="user-middle-name">Middle name</Label>
                  <Input
                    id="user-middle-name"
                    maxLength={80}
                    value={middleName}
                    onChange={(event) => setMiddleName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-last-name">Last name</Label>
                  <Input
                    id="user-last-name"
                    maxLength={80}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="user-contact">Mobile number</Label>
                  <Input
                    id="user-contact"
                    type="tel"
                    value={contactNumber}
                    onChange={(event) => setContactNumber(event.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="user-avatar">Avatar URL</Label>
                <Input
                  id="user-avatar"
                  type="url"
                  placeholder="https://"
                  value={avatar}
                  onChange={(event) => setAvatar(event.target.value)}
                />
              </div>
              {
                <div className="space-y-2">
                  <Label htmlFor="user-password">
                    {user
                      ? 'New temporary password (optional)'
                      : 'Initial password'}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      required={!user}
                      id="user-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Copy password"
                      disabled={!password}
                      onClick={() =>
                        void navigator.clipboard
                          .writeText(password)
                          .then(() => toast.success('Password copied'))
                          .catch(() =>
                            toast.error(
                              'Copy unavailable; reveal and copy the password manually.',
                            ),
                          )
                      }
                    >
                      <Copy />
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    type="button"
                    size="sm"
                    onClick={() => {
                      setPassword(generatedPassword())
                      setShowPassword(true)
                    }}
                  >
                    <RefreshCw />
                    Generate password
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Share this initial password securely. It must be changed
                    after the first login.
                  </p>
                </div>
              }
              {actor?.isAdmin && (
                <div className="space-y-2">
                  <Label htmlFor="user-level">Account level</Label>
                  <select
                    id="user-level"
                    className="h-10 w-full rounded-lg border bg-card px-3 text-sm"
                    value={level}
                    onChange={(event) =>
                      setLevel(event.target.value as 'admin' | 'user')
                    }
                  >
                    <option value="user">User</option>
                    <option value="admin">System administrator</option>
                  </select>
                </div>
              )}
            </fieldset>
            {assign && (
              <section className="space-y-3">
                <Label>Roles</Label>
                <div className="flex flex-wrap gap-2">
                  {roles.map((role) => (
                    <Button
                      key={role.id}
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={mutation.isPending}
                      onClick={() =>
                        setRoles(roles.filter((x) => x.id !== role.id))
                      }
                    >
                      {role.name} ×
                    </Button>
                  ))}
                </div>
                <Input
                  aria-label="Search roles"
                  placeholder="Search roles"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {options.isError && (
                  <p role="alert">{getApiErrorMessage(options.error)}</p>
                )}
                {options.data?.pages
                  .flatMap((page) => page.items)
                  .map((group) => (
                    <label
                      key={group.id}
                      className="flex items-center gap-3 rounded-lg border p-3 text-sm"
                    >
                      <Checkbox
                        disabled={mutation.isPending}
                        checked={roles.some((role) => role.id === group.id)}
                        onCheckedChange={(checked) =>
                          setRoles(
                            checked
                              ? [
                                  ...roles.filter((x) => x.id !== group.id),
                                  {
                                    id: group.id,
                                    name: group.name,
                                    description: group.description,
                                  },
                                ]
                              : roles.filter((role) => role.id !== group.id),
                          )
                        }
                      />
                      {group.name}
                    </label>
                  ))}
                {options.hasNextPage && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={options.isFetchingNextPage}
                    onClick={() => void options.fetchNextPage()}
                  >
                    Load more roles
                  </Button>
                )}
              </section>
            )}
            {mutation.isError && (
              <p role="alert" className="text-sm text-destructive">
                {savedId ? 'User saved; retry to finish assigning roles. ' : ''}
                {getApiErrorMessage(mutation.error)}
              </p>
            )}
          </form>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="outline"
            disabled={mutation.isPending}
            onClick={close}
          >
            Cancel
          </Button>
          <Button type="submit" form="user-form" disabled={mutation.isPending}>
            {mutation.isPending
              ? 'Saving...'
              : savedId
                ? 'Retry role assignment'
                : user
                  ? 'Update'
                  : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
