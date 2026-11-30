import { useInfiniteQuery } from '@tanstack/react-query'
import { getRoles } from '@/api/endpoints/permissions.api'
import { searchUsers } from '@/api/endpoints/users.api'
export function useRoleOptions(search: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ['role-options', search],
    queryFn: ({ pageParam }) => getRoles({ search, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
    enabled,
    staleTime: 60000,
  })
}
export function useUserOptions(
  search: string,
  enabled: boolean,
  roleId?: string,
) {
  return useInfiniteQuery({
    queryKey: ['user-options', search, roleId],
    queryFn: ({ pageParam }) =>
      searchUsers({
        search,
        page: pageParam,
        ...(roleId ? { roleIds: [roleId] } : {}),
      }),
    initialPageParam: 1,
    getNextPageParam: (page) => (page.hasMore ? page.nextPage : undefined),
    enabled,
    staleTime: 30000,
  })
}
