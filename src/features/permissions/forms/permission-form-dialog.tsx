import { useDeferredValue, useState } from 'react'
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  assignPermissions,
  getAvailablePermissions,
  getRoleUsers,
  getUserRoles,
  syncRoleUsers,
  syncUserRoles,
} from '@/api/endpoints/permissions.api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PermissionPills } from '@/components/permission-pills'
import { useRoleOptions, useUserOptions } from '@/hooks/use-option-queries'
import { useAuthStore } from '@/store/auth.store'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
import type { RoleGroup, UserGroup } from '@/schema/permissions.schema'
type Props = {
  target: 'ROLE' | 'USER'
  role?: RoleGroup
  user?: UserGroup
  readOnly?: boolean
  tab: string
  onTab: (tab: string) => void
  onClose: () => void
  onEdit: () => void
}
export function PermissionFormDialog({
  target,
  role,
  user,
  readOnly = false,
  tab,
  onTab,
  onClose,
  onEdit,
}: Props) {
  const actor = useAuthStore((s) => s.user)
  const client = useQueryClient()
  const id = role?.RoleId ?? user?.UserId
  const editGrants = !readOnly && can(actor, 'permissions.update')
  const editMembers = !readOnly && can(actor, 'users.update')
  const canEdit = can(actor, 'permissions.update') || can(actor, 'users.update')
  const [name, setName] = useState(role?.role.Name ?? '')
  const [description, setDescription] = useState(role?.role.Description ?? '')
  const [selectedUser, setSelectedUser] = useState(
    user
      ? {
          id: user.UserId,
          name:
            [user.user.FirstName, user.user.MiddleName, user.user.LastName]
              .filter(Boolean)
              .join(' ') || user.user.Email,
        }
      : null,
  )
  const [permissions, setPermissions] = useState(
    role?.Permissions ?? user?.Permissions ?? [],
  )
  const [search, setSearch] = useState('')
  const deferred = useDeferredValue(search)
  const isAssignments = tab === 'assignments' || tab === 'users'
  const available = useInfiniteQuery({
    queryKey: ['available-permissions'],
    queryFn: ({ pageParam }) => getAvailablePermissions({ page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
    enabled: editGrants && can(actor, 'permissions.read'),
    staleTime: 60000,
  })
  const roleUsers = useInfiniteQuery({
    queryKey: ['permissions', 'role-users', id],
    queryFn: ({ pageParam }) => getRoleUsers(id!, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
    enabled: Boolean(
      id && target === 'ROLE' && isAssignments && can(actor, 'roles.read'),
    ),
  })
  const userRoles = useInfiniteQuery({
    queryKey: ['permissions', 'user-roles', id],
    queryFn: ({ pageParam }) => getUserRoles(id!, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
    enabled: Boolean(
      id && target === 'USER' && isAssignments && can(actor, 'users.read'),
    ),
  })
  const users = useUserOptions(
    deferred,
    can(actor, 'users.read') &&
      ((!id && target === 'USER') ||
        (isAssignments && target === 'ROLE' && editMembers)),
  )
  const roles = useRoleOptions(
    deferred,
    isAssignments &&
      target === 'USER' &&
      editMembers &&
      can(actor, 'roles.read'),
  )
  const save = useMutation({
    mutationFn: () =>
      target === 'ROLE'
        ? assignPermissions({
            Target: 'ROLE',
            ...(id ? { TargetId: id } : {}),
            Role: { Name: name, Description: description || null },
            Permissions: permissions,
          })
        : assignPermissions({
            Target: 'USER',
            TargetId: selectedUser?.id ?? '',
            Permissions: permissions,
          }),
    onSuccess: async () => {
      await client.invalidateQueries()
      toast.success('Permissions saved')
      onClose()
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const membership = useMutation({
    mutationFn: async ({
      memberId,
      remove,
    }: {
      memberId: string
      remove: boolean
    }): Promise<unknown> =>
      target === 'ROLE'
        ? syncRoleUsers(id!, [memberId], remove ? 'remove' : 'add')
        : syncUserRoles(id!, [memberId], remove ? 'remove' : 'add'),
    onSuccess: async () => {
      await client.invalidateQueries()
      toast.success('Assignments updated')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const grouped = Object.entries(
    (available.data?.pages.flatMap((page) => page.items) ?? []).reduce<
      Record<string, string[]>
    >((groups, key) => {
      ;(groups[key.split('.')[0]!] ??= []).push(key)
      return groups
    }, {}),
  )
  const dirty =
    name !== (role?.role.Name ?? '') ||
    description !== (role?.role.Description ?? '') ||
    permissions.slice().sort().join() !==
      (role?.Permissions ?? user?.Permissions ?? []).slice().sort().join()
  function close() {
    if (
      !save.isPending &&
      !membership.isPending &&
      (readOnly || !dirty || window.confirm('Discard unsaved changes?'))
    )
      onClose()
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {readOnly
              ? (role?.role.Name ??
                [
                  user?.user.FirstName,
                  user?.user.MiddleName,
                  user?.user.LastName,
                ]
                  .filter(Boolean)
                  .join(' ') ??
                user?.user.Email)
              : id
                ? 'Update Permissions'
                : 'Assign Permissions'}
          </DialogTitle>
          <DialogDescription>
            {target === 'ROLE' ? 'Role' : 'User'} permissions and assignments
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form
            id="permission-form"
            onSubmit={(event) => {
              event.preventDefault()
              save.mutate()
            }}
            className="space-y-6"
          >
            {target === 'ROLE' && editGrants && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="role-name">Role name</Label>
                  <Input
                    required
                    id="role-name"
                    maxLength={80}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role-description">Description</Label>
                  <Textarea
                    id="role-description"
                    maxLength={500}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </div>
              </>
            )}
            {target === 'USER' && !id && editGrants && (
              <section className="space-y-3">
                <Label>Select user</Label>
                <Input
                  aria-label="Search users"
                  placeholder="Search users"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {selectedUser && (
                  <p className="text-sm">Selected: {selectedUser.name}</p>
                )}
                {!can(actor, 'users.read') && (
                  <p className="text-sm text-muted-foreground">
                    Users read permission is required to search accounts.
                  </p>
                )}
                {users.data?.pages
                  .flatMap((page) => page.users)
                  .map((item) => (
                    <Button
                      key={item.Id}
                      type="button"
                      variant={
                        selectedUser?.id === item.Id ? 'secondary' : 'outline'
                      }
                      className="w-full justify-start"
                      onClick={() =>
                        setSelectedUser({
                          id: item.Id,
                          name:
                            [item.FirstName, item.MiddleName, item.LastName]
                              .filter(Boolean)
                              .join(' ') || item.Email,
                        })
                      }
                    >
                      {[item.FirstName, item.MiddleName, item.LastName]
                        .filter(Boolean)
                        .join(' ') || item.Email}
                      <span className="truncate text-xs text-muted-foreground">
                        {item.Email}
                      </span>
                    </Button>
                  ))}
                {users.hasNextPage && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={users.isFetchingNextPage}
                    onClick={() => void users.fetchNextPage()}
                  >
                    Load more users
                  </Button>
                )}
              </section>
            )}
            <Tabs
              value={id ? tab : 'permissions'}
              onValueChange={onTab}
              className="space-y-6"
            >
              {id && (
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value={readOnly ? 'overview' : 'permissions'}>
                    {readOnly ? 'Overview' : 'Permissions'}
                  </TabsTrigger>
                  <TabsTrigger value={readOnly ? 'users' : 'assignments'}>
                    {target === 'ROLE' ? 'Users' : 'Roles'}
                  </TabsTrigger>
                </TabsList>
              )}
              <TabsContent
                value={readOnly ? 'overview' : 'permissions'}
                className="space-y-4"
              >
                {!editGrants ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      {role?.role.Description || user?.user.Email || '-'}
                    </p>
                    <PermissionPills permissions={permissions} />
                  </>
                ) : (
                  <>
                    {available.isPending && (
                      <p role="status">Loading permissions...</p>
                    )}
                    {available.isError && (
                      <p role="alert">{getApiErrorMessage(available.error)}</p>
                    )}
                    {grouped.map(([group, keys]) => (
                      <fieldset key={group} className="space-y-3">
                        <legend className="mb-3 text-sm font-medium capitalize">
                          {group}
                        </legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {keys.map((key) => (
                            <label
                              key={key}
                              className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"
                            >
                              <Checkbox
                                disabled={!can(actor, key) || save.isPending}
                                checked={permissions.includes(key)}
                                onCheckedChange={(checked) =>
                                  setPermissions(
                                    checked
                                      ? [...permissions, key]
                                      : permissions.filter(
                                          (value) => value !== key,
                                        ),
                                  )
                                }
                              />
                              {key}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ))}
                    {available.hasNextPage && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={available.isFetchingNextPage}
                        onClick={() => void available.fetchNextPage()}
                      >
                        Load more permissions
                      </Button>
                    )}
                  </>
                )}
              </TabsContent>
              <TabsContent
                value={readOnly ? 'users' : 'assignments'}
                className="space-y-4"
              >
                {((roleUsers.isPending &&
                  roleUsers.fetchStatus === 'fetching') ||
                  (userRoles.isPending &&
                    userRoles.fetchStatus === 'fetching')) && (
                  <p role="status">Loading assignments...</p>
                )}
                {(roleUsers.isError || userRoles.isError) && (
                  <p role="alert">
                    {getApiErrorMessage(roleUsers.error || userRoles.error)}
                  </p>
                )}
                {target === 'ROLE'
                  ? (
                      roleUsers.data?.pages.flatMap((page) => page.items) ?? []
                    ).map((binding) => (
                      <div
                        key={binding.UserId}
                        className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                      >
                        <span className="min-w-0 truncate">
                          {[
                            binding.user.FirstName,
                            binding.user.MiddleName,
                            binding.user.LastName,
                          ]
                            .filter(Boolean)
                            .join(' ') || binding.user.Email}
                          <span className="block truncate text-xs text-muted-foreground">
                            {binding.user.Email}
                          </span>
                        </span>
                        {editMembers && (
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={membership.isPending}
                            onClick={() =>
                              membership.mutate({
                                memberId: binding.UserId,
                                remove: true,
                              })
                            }
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    ))
                  : (
                      userRoles.data?.pages.flatMap((page) => page.items) ?? []
                    ).map((binding) => (
                      <div
                        key={binding.RoleId}
                        className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                      >
                        <span>{binding.role.Name}</span>
                        {editMembers && (
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={membership.isPending}
                            onClick={() =>
                              membership.mutate({
                                memberId: binding.RoleId,
                                remove: true,
                              })
                            }
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                {(target === 'ROLE'
                  ? roleUsers.hasNextPage
                  : userRoles.hasNextPage) && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      roleUsers.isFetchingNextPage ||
                      userRoles.isFetchingNextPage
                    }
                    onClick={() =>
                      void (target === 'ROLE'
                        ? roleUsers.fetchNextPage()
                        : userRoles.fetchNextPage())
                    }
                  >
                    Load more assignments
                  </Button>
                )}
                {editMembers && (
                  <>
                    <Input
                      aria-label={
                        target === 'ROLE'
                          ? 'Search users to add'
                          : 'Search roles to add'
                      }
                      placeholder={
                        target === 'ROLE'
                          ? 'Search users to add'
                          : 'Search roles to add'
                      }
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    {target === 'ROLE' && !can(actor, 'users.read') && (
                      <p className="text-sm text-muted-foreground">
                        Users read permission is required to search accounts.
                      </p>
                    )}
                    {target === 'ROLE'
                      ? users.data?.pages
                          .flatMap((page) => page.users)
                          .filter(
                            (item) =>
                              !roleUsers.data?.pages
                                .flatMap((page) => page.items)
                                .some((binding) => binding.UserId === item.Id),
                          )
                          .map((item) => (
                            <Button
                              key={item.Id}
                              type="button"
                              variant="outline"
                              className="w-full justify-between"
                              disabled={
                                membership.isPending || !roleUsers.isSuccess
                              }
                              onClick={() =>
                                membership.mutate({
                                  memberId: item.Id,
                                  remove: false,
                                })
                              }
                            >
                              {[item.FirstName, item.MiddleName, item.LastName]
                                .filter(Boolean)
                                .join(' ') || item.Email}
                              <span>Add</span>
                            </Button>
                          ))
                      : roles.data?.pages
                          .flatMap((page) => page.items)
                          .filter(
                            (item) =>
                              !userRoles.data?.pages
                                .flatMap((page) => page.items)
                                .some((binding) => binding.RoleId === item.id),
                          )
                          .map((item) => (
                            <Button
                              key={item.id}
                              type="button"
                              variant="outline"
                              className="w-full justify-between"
                              disabled={
                                membership.isPending || !userRoles.isSuccess
                              }
                              onClick={() =>
                                membership.mutate({
                                  memberId: item.id,
                                  remove: false,
                                })
                              }
                            >
                              {item.name}
                              <span>Add</span>
                            </Button>
                          ))}
                    {target === 'USER' && roles.hasNextPage && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={roles.isFetchingNextPage}
                        onClick={() => void roles.fetchNextPage()}
                      >
                        Load more roles
                      </Button>
                    )}
                    {target === 'ROLE' && users.hasNextPage && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={users.isFetchingNextPage}
                        onClick={() => void users.fetchNextPage()}
                      >
                        Load more
                      </Button>
                    )}
                  </>
                )}
              </TabsContent>
            </Tabs>
            {(users.isError || roles.isError) && (
              <p role="alert">
                {getApiErrorMessage(users.error || roles.error)}
              </p>
            )}
            {save.isError && (
              <p role="alert" className="text-sm text-destructive">
                {getApiErrorMessage(save.error)}
              </p>
            )}
          </form>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="outline"
            disabled={save.isPending || membership.isPending}
            onClick={close}
          >
            {readOnly ? 'Close' : 'Cancel'}
          </Button>
          {readOnly
            ? canEdit && <Button onClick={onEdit}>Edit</Button>
            : editGrants && (
                <Button
                  type="submit"
                  form="permission-form"
                  disabled={
                    save.isPending ||
                    available.isPending ||
                    available.isError ||
                    (target === 'USER' && !selectedUser)
                  }
                >
                  {save.isPending ? 'Saving...' : id ? 'Update' : 'Save'}
                </Button>
              )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
