import { api } from '@/api/axios'
import {
  userSchema,
  profilePictureSchema,
  uploadedProfilePictureSchema,
  profilePictureFileSchema,
  userListSchema,
  userListQuerySchema,
  createUserSchema,
  updateUserSchema,
} from '@/schema/users.schema'
import { idSchema } from '@/schema/permissions.schema'
import type { UserListQuery } from '@/schema/users.schema'
import type { z } from 'zod'
export async function searchUsers(input: UserListQuery) {
  const query = userListQuerySchema.parse(input)
  return userListSchema.parse(
    (
      await api.get<unknown>('/users', {
        params: { ...query, roleIds: query.roleIds?.join(',') },
      })
    ).data,
  )
}
export async function searchArchivedUsers(input: UserListQuery) {
  const {
    roleIds: _role,
    isActive: _active,
    ...query
  } = userListQuerySchema.parse(input)
  return userListSchema.parse(
    (await api.get<unknown>('/users/archived', { params: query })).data,
  )
}
export async function getUser(id: string) {
  return userSchema.parse(
    (await api.get<unknown>(`/users/${idSchema.parse(id)}`)).data,
  )
}
export async function createUser(input: z.input<typeof createUserSchema>) {
  const body = createUserSchema.parse(input)
  return userSchema.parse(
    (
      await api.post<unknown>('/users', {
        ...body,
        ProfilePicturePath: body.ProfilePicturePath || null,
      })
    ).data,
  )
}
export async function updateUser(
  id: string,
  input: z.input<typeof updateUserSchema>,
) {
  const body = updateUserSchema.parse(input)
  return userSchema.parse(
    (
      await api.patch<unknown>(`/users/${idSchema.parse(id)}`, {
        ...body,
        ...(body.ProfilePicturePath === undefined
          ? {}
          : { ProfilePicturePath: body.ProfilePicturePath || null }),
      })
    ).data,
  )
}
export async function setUserDisabled(id: string, disabled: boolean) {
  return updateUser(id, { IsActive: !disabled })
}
export async function archiveUser(id: string) {
  await api.patch<unknown>(`/users/archive/${idSchema.parse(id)}`, {})
}
export async function unarchiveUser(id: string) {
  await api.patch<unknown>(`/users/unarchive/${idSchema.parse(id)}`, {})
}
export async function deleteUser(id: string) {
  await api.delete(`/users/${idSchema.parse(id)}`)
}

export async function uploadProfilePicture(file: File) {
  const data = new FormData()
  data.append('file', profilePictureFileSchema.parse(file))
  return uploadedProfilePictureSchema.parse((await api.post<unknown>('/users/upload-profile-picture', data, { headers: { 'Content-Type': undefined } })).data)
}
export async function getProfilePicture(id: string) {
  return profilePictureSchema.parse((await api.get<unknown>(`/users/${idSchema.parse(id)}/profile-picture`)).data)
}
