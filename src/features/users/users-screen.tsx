'use client'
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  deleteUser,
  getUser,
  searchUsers,
  searchArchivedUsers,
} from '@/api/endpoints/users.api'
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
import { StatusBadge } from '@/components/status-badge'
import { UserFormDialog } from '@/features/users/forms/user-form-dialog'
import { UserDetailsDialog } from '@/features/users/dialogs/user-details-dialog'
import { UserDeleteDialog } from '@/features/users/dialogs/user-delete-dialog'
import { useScreenState } from '@/hooks/use-screen-state'
import { useAuthStore } from '@/store/auth.store'
import { can } from '@/lib/permissions'
import { getApiErrorMessage } from '@/lib/admin-page-helpers'
export default function UsersScreen() {
  const state = useScreenState('users')
  const actor = useAuthStore((s) => s.user)
  const client = useQueryClient()
  const id = state.params.get('id')
  const dialog = state.params.get('dialog')
  const archived = state.params.get('tab') === 'archived'
  const list = useInfiniteQuery({
    queryKey: ['users', archived, state.deferredSearch],
    queryFn: ({ pageParam }) =>
      (archived ? searchArchivedUsers : searchUsers)({
        search: state.deferredSearch,
        page: pageParam,
      }),
    initialPageParam: 1,
    getNextPageParam: (page) =>
      page.page * page.pageSize < page.total ? page.page + 1 : undefined,
  })
  const detail = useQuery({
    queryKey: ['users', 'detail', id],
    queryFn: () => getUser(id!),
    enabled: Boolean(
      !archived && id && ['details', 'edit'].includes(dialog ?? ''),
    ),
  })
  const removal = useMutation({
    mutationFn: () => deleteUser(id!),
    onSuccess: async () => {
      await client.invalidateQueries()
      state.close()
      toast.success('User deleted')
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  })
  const users = list.data?.pages.flatMap((page) => page.users) ?? []
  const selected = archived ? users.find((user) => user.Id === id) : detail.data
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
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
            onCreate={() => state.update({ dialog: 'create', id: undefined })}
            createAriaLabel="Add user"
            showCreate={!archived && can(actor, 'users.create')}
          />
        }
      />
      <Tabs
        value={archived ? 'archived' : 'active'}
        onValueChange={(tab) =>
          state.update({ tab, dialog: undefined, id: undefined })
        }
      >
        <TabsList>
          <TabsTrigger value="active">Active users</TabsTrigger>
          <TabsTrigger value="archived">Archived users</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="space-y-6">
        {list.isPending && <EntityPageLoading viewMode={state.view} />}{' '}
        {list.isError && <PageError message={getApiErrorMessage(list.error)} />}{' '}
        {list.isSuccess && !users.length && (
          <EmptyState
            title="No users found."
            searchQuery={state.deferredSearch}
          />
        )}{' '}
        {users.length > 0 && (
          <>
            <p className="text-xs text-muted-foreground">
              {list.data?.pages[0]?.total} users
            </p>
            <EntityCollection
              view={state.view}
              items={users.map((user) => ({
                id: user.Id,
                title:
                  [user.FirstName, user.MiddleName, user.LastName]
                    .filter(Boolean)
                    .join(' ') || user.Email,
                subtitle: user.Email,
                image: user.ProfilePicturePath,
                badges: (
                  <div className="flex flex-wrap gap-1">
                    {user.userRoles.slice(0, 2).map((role) => (
                      <Badge key={role.RoleId} variant="secondary">
                        {role.role.Name}
                      </Badge>
                    ))}
                    {user.userRoles.length > 2 && (
                      <Badge variant="secondary">
                        +{user.userRoles.length - 2} more
                      </Badge>
                    )}
                  </div>
                ),
                meta: <StatusBadge active={user.IsActive} />,
              }))}
              onDetails={(id) => state.update({ dialog: 'details', id })}
              onEdit={
                !archived && can(actor, 'users.update')
                  ? (id) => state.update({ dialog: 'edit', id })
                  : undefined
              }
              onDelete={
                can(actor, 'users.delete')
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
            {list.isFetchingNextPage ? 'Loading...' : 'Load more users'}
          </Button>
        )}
      </div>
      {dialog === 'create' && can(actor, 'users.create') && (
        <UserFormDialog onClose={state.close} />
      )}{' '}
      {dialog === 'edit' && selected && can(actor, 'users.update') && (
        <UserFormDialog
          key={selected.Id}
          user={selected}
          onClose={state.close}
        />
      )}{' '}
      {dialog === 'details' && selected && (
        <UserDetailsDialog
          user={selected}
          onClose={state.close}
          onEdit={() => state.update({ dialog: 'edit' })}
        />
      )}{' '}
      {id && ['edit', 'details'].includes(dialog ?? '') && detail.isError && (
        <PageError message={getApiErrorMessage(detail.error)} />
      )}{' '}
      {dialog === 'delete' && id && can(actor, 'users.delete') && (
        <UserDeleteDialog
          open
          isPending={removal.isPending}
          onClose={state.close}
          onConfirm={() => removal.mutate()}
        />
      )}
    </div>
  )
}
