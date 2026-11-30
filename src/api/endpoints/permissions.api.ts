import { api } from '@/api/axios'
import {
  assignmentSchema,
  permissionListSchema,
  permissionQuerySchema,
  permissionRowsSchema,
  permissionPageQuerySchema,
  roleListSchema,
  roleUsersPageSchema,
  userRolesPageSchema,
  availablePermissionsPageSchema,
  roleRecordSchema,
  roleUsersSchema,
  userRolesSchema,
  roleIdsSchema,
  userIdsSchema,
  idSchema,
} from '@/schema/permissions.schema'
import type {
  Assignment,
  PermissionQuery,
  PermissionPageQuery,
  MembershipMode,
} from '@/schema/permissions.schema'
export async function listPermissions(input: PermissionQuery) {
  return permissionListSchema.parse(
    (
      await api.get<unknown>('/permissions', {
        params: permissionQuerySchema.parse(input),
      })
    ).data,
  )
}
export async function getRoles(input: PermissionPageQuery = {}) {
  return roleListSchema.parse(
    (
      await api.get<unknown>('/permissions/roles', {
        params: permissionPageQuerySchema.parse(input),
      })
    ).data,
  )
}
export async function getAvailablePermissions(input: PermissionPageQuery = {}) {
  return availablePermissionsPageSchema.parse(
    (
      await api.get<unknown>('/permissions/available', {
        params: permissionPageQuerySchema.parse(input),
      })
    ).data,
  )
}
export async function assignPermissions(input: Assignment) {
  return permissionRowsSchema.parse(
    (await api.post<unknown>('/permissions', assignmentSchema.parse(input)))
      .data,
  )
}
export async function deleteRole(id: string) {
  return roleRecordSchema.parse(
    (await api.delete<unknown>(`/permissions/roles/${idSchema.parse(id)}`))
      .data,
  )
}
export async function getRoleUsers(
  id: string,
  input: PermissionPageQuery = {},
) {
  return roleUsersPageSchema.parse(
    (
      await api.get<unknown>(`/permissions/roles/${idSchema.parse(id)}/users`, {
        params: permissionPageQuerySchema.parse(input),
      })
    ).data,
  )
}
export async function syncRoleUsers(
  id: string,
  ids: string[],
  mode: MembershipMode = 'replace',
) {
  return roleUsersSchema.parse(
    (
      await api.put<unknown>(
        `/permissions/roles/${idSchema.parse(id)}/users`,
        userIdsSchema.parse({ UserIds: ids, Mode: mode }),
      )
    ).data,
  )
}
export async function getUserRoles(
  id: string,
  input: PermissionPageQuery = {},
) {
  return userRolesPageSchema.parse(
    (
      await api.get<unknown>(`/permissions/users/${idSchema.parse(id)}/roles`, {
        params: permissionPageQuerySchema.parse(input),
      })
    ).data,
  )
}
export async function syncUserRoles(
  id: string,
  ids: string[],
  mode: MembershipMode = 'replace',
) {
  return userRolesSchema.parse(
    (
      await api.put<unknown>(
        `/permissions/users/${idSchema.parse(id)}/roles`,
        roleIdsSchema.parse({ RoleIds: ids, Mode: mode }),
      )
    ).data,
  )
}
