'use client'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { ShieldCheck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import {
  assignPermissions,
  deleteRole,
  listPermissions,
} from '@/api/endpoints/permissions.api'
import { PageToolbar } from '@/components/page-toolbar'
import { SearchInput } from '@/components/search-input'
import { CrudViewModeActions } from '@/components/crud-view-mode-actions'
import { EntityCollection } from '@/components/entity-collection'
import { EntityPageLoading } from '@/components/entity-page-loading'
import { EmptyState } from '@/components/empty-state'
import { PageError } from '@/components/page-error'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PermissionFormDialog } from '@/features/permissions/forms/permission-form-dialog'
import { useScreenState } from '@/hooks/use-screen-state'
import { useAuthStore } from '@/store/auth.store'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
export default function PermissionsScreen() {
  const state = useScreenState('permissions')
  const actor = useAuthStore((s) => s.user)
  const client = useQueryClient()
  const target = state.params.get('tab') === 'user' ? 'USER' : 'ROLE'
  const id = state.params.get('id')
  const dialog = state.params.get('dialog')
  const canEdit = can(actor, 'permissions.update') || can(actor, 'users.update')
  const canDelete = can(
    actor,
    target === 'ROLE' ? 'roles.delete' : 'permissions.update',
  )
  const list = useInfiniteQuery({
    queryKey: ['permissions', 'list', target, state.deferredSearch],
    queryFn: ({ pageParam }) =>
      listPermissions({
        target,
        search: state.deferredSearch,
        page: pageParam,
      }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
  })
  const detail = useQuery({
    queryKey: ['permissions', 'detail', target, id],
    queryFn: () => listPermissions({ target, targetId: id!, pageSize: 1 }),
    enabled: Boolean(id && ['edit', 'details'].includes(dialog ?? '')),
  })
  const removal = useMutation({
    mutationFn: async (): Promise<unknown> =>
      target === 'ROLE'
        ? deleteRole(id!)
        : assignPermissions({ Target: 'USER', TargetId: id!, Permissions: [] }),
    onSuccess: async () => {
      await client.invalidateQueries()
      state.close()
      toast.success(
        target === 'ROLE' ? 'Role deleted' : 'Direct permissions removed',
      )
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const groups =
    list.data?.pages.flatMap((page) =>
      target === 'ROLE'
        ? page.rolePermissions.map((group) => ({
            id: group.RoleId,
            title: group.role.Name,
            subtitle: group.role.Description || '-',
            permissions: group.Permissions,
          }))
        : page.userPermissions.map((group) => ({
            id: group.UserId,
            title:
              [group.user.FirstName, group.user.MiddleName, group.user.LastName]
                .filter(Boolean)
                .join(' ') || group.user.Email,
            subtitle: group.user.Email,
            permissions: group.Permissions,
          })),
    ) ?? []
  const role = detail.data?.rolePermissions[0]
  const user = detail.data?.userPermissions[0]
  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <Tabs
        value={target}
        onValueChange={(value) =>
          state.update({
            tab: value === 'USER' ? 'user' : 'role',
            dialog: undefined,
            id: undefined,
            editTab: undefined,
            detailTab: undefined,
          })
        }
      >
        <div className="space-y-4">
          <PageToolbar
            search={
              <SearchInput
                value={state.search}
                onChange={(event) => {
                  state.setSearch(event.target.value)
                  state.update({ q: event.target.value }, true)
                }}
              />
            }
            actions={
              <CrudViewModeActions
                viewMode={state.view}
                onViewModeChange={state.setView}
                onCreate={() =>
                  state.update({ dialog: 'create', id: undefined })
                }
                createAriaLabel={
                  target === 'ROLE' ? 'Add role' : 'Add user permissions'
                }
                showCreate={can(actor, 'permissions.update')}
              />
            }
          />
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="ROLE" className="gap-2">
              <ShieldCheck className="size-4" />
              Roles
            </TabsTrigger>
            <TabsTrigger value="USER" className="gap-2">
              <UserRound className="size-4" />
              Users
            </TabsTrigger>
          </TabsList>
        </div>
      </Tabs>
      <div className="space-y-6">
        {list.isPending && (
          <EntityPageLoading viewMode={state.view} tableColumns={2} />
        )}{' '}
        {list.isError && <PageError message={getApiErrorMessage(list.error)} />}{' '}
        {list.isSuccess && !groups.length && (
          <EmptyState
            title={`No ${target === 'ROLE' ? 'roles' : 'user permissions'} found.`}
            searchQuery={state.deferredSearch}
          />
        )}{' '}
        {groups.length > 0 && (
          <>
            <p className="text-xs text-muted-foreground">
              {target === 'ROLE'
                ? list.data?.pages[0]?.roleTotal
                : list.data?.pages[0]?.userTotal}{' '}
              {target === 'ROLE' ? 'roles' : 'users'}
            </p>
            <EntityCollection
              view={state.view}
              items={groups.map((group) => ({
                id: group.id,
                title: group.title,
                subtitle: group.subtitle,
                badges: (
                  <div className="flex flex-wrap gap-1">
                    {group.permissions.slice(0, 2).map((key) => (
                      <Badge key={key} variant="secondary">
                        {key}
                      </Badge>
                    ))}
                    {group.permissions.length > 2 && (
                      <Badge variant="secondary">
                        +{group.permissions.length - 2} more
                      </Badge>
                    )}
                  </div>
                ),
                meta: (
                  <span className="text-xs text-muted-foreground">
                    {group.permissions.length} permissions
                  </span>
                ),
              }))}
              onDetails={(id) =>
                state.update({ dialog: 'details', id, detailTab: 'overview' })
              }
              onEdit={
                canEdit
                  ? (id) =>
                      state.update({
                        dialog: 'edit',
                        id,
                        editTab: can(actor, 'permissions.update')
                          ? 'permissions'
                          : 'assignments',
                      })
                  : undefined
              }
              onDelete={
                canDelete
                  ? (id) => state.update({ dialog: 'delete', id })
                  : undefined
              }
            />
          </>
        )}
        {list.hasNextPage && (
          <Button
            variant="outline"
            disabled={list.isFetchingNextPage}
            onClick={() => void list.fetchNextPage()}
          >
            Load more
          </Button>
        )}
      </div>
      {dialog === 'create' && can(actor, 'permissions.update') && (
        <PermissionFormDialog
          key={target}
          target={target}
          tab="permissions"
          onTab={() => {}}
          onClose={state.close}
          onEdit={() => {}}
        />
      )}
      {id &&
        ['edit', 'details'].includes(dialog ?? '') &&
        (role || user) &&
        (dialog === 'details' || canEdit) && (
          <PermissionFormDialog
            key={`${target}-${id}-${dialog}`}
            target={target}
            role={role}
            user={user}
            readOnly={dialog === 'details'}
            tab={
              (dialog === 'details'
                ? state.params.get('detailTab')
                : state.params.get('editTab')) ??
              (dialog === 'details' ? 'overview' : 'permissions')
            }
            onTab={(tab) =>
              state.update(
                dialog === 'details' ? { detailTab: tab } : { editTab: tab },
              )
            }
            onClose={state.close}
            onEdit={() =>
              state.update({
                dialog: 'edit',
                editTab: can(actor, 'permissions.update')
                  ? 'permissions'
                  : 'assignments',
              })
            }
          />
        )}{' '}
      {detail.isError && (
        <PageError message={getApiErrorMessage(detail.error)} />
      )}{' '}
      {dialog === 'delete' && id && canDelete && (
        <Dialog
          open
          onOpenChange={(open) => !open && !removal.isPending && state.close()}
        >
          <DialogContent mobileLayout="dialog" className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Confirm Deletion</DialogTitle>
              <DialogDescription>
                {target === 'ROLE'
                  ? 'Delete this role and all of its assignments?'
                  : 'Remove all direct permissions for this user? Inherited role permissions remain.'}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                disabled={removal.isPending}
                onClick={state.close}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={removal.isPending}
                onClick={() => removal.mutate()}
              >
                {removal.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
