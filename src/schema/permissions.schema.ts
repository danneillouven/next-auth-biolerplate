import { z } from 'zod'
import { roleSummarySchema } from '@/schema/auth.schema'
export const roleRecordSchema = z
  .object({
    Id: z.uuid(),
    Name: z.string(),
    Description: z.string().nullable(),
    CreatedAt: z.string(),
    UpdatedAt: z.string(),
  })
  .passthrough()
export const roleGroupSchema = z
  .object({
    RoleId: z.uuid(),
    role: roleRecordSchema,
    Permissions: z.array(z.string()),
  })
  .passthrough()
export const userGroupSchema = z
  .object({
    UserId: z.uuid(),
    user: z
      .object({
        Id: z.uuid(),
        Email: z.email(),
        FirstName: z.string(),
        MiddleName: z.string().nullable(),
        LastName: z.string(),
      })
      .passthrough(),
    Permissions: z.array(z.string()),
  })
  .passthrough()
export const permissionListSchema = z
  .object({
    rolePermissions: z.array(roleGroupSchema),
    userPermissions: z.array(userGroupSchema),
    total: z.number(),
    roleTotal: z.number(),
    userTotal: z.number(),
    page: z.number(),
    pageSize: z.number(),
    hasMore: z.boolean(),
    nextPage: z.number().optional(),
  })
  .passthrough()
export const permissionQuerySchema = z.object({
  target: z.enum(['ROLE', 'USER']),
  targetId: z.uuid().optional(),
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
})
export const assignmentSchema = z.discriminatedUnion('Target', [
  z.object({
    Target: z.literal('ROLE'),
    TargetId: z.uuid().optional(),
    Role: z.object({
      Name: z.string().trim().min(1).max(80),
      Description: z.string().max(500).nullable(),
    }),
    Permissions: z.array(z.string()),
  }),
  z.object({
    Target: z.literal('USER'),
    TargetId: z.uuid(),
    Permissions: z.array(z.string()),
  }),
])
export const permissionRowSchema = z
  .object({
    Id: z.uuid(),
    Permission: z.string(),
    CreatedAt: z.string(),
    RoleId: z.uuid().optional(),
    UserId: z.uuid().optional(),
    GrantedByUserId: z.uuid().nullable().optional(),
  })
  .passthrough()
export const userRolesSchema = z.array(
  z
    .object({ UserId: z.uuid(), RoleId: z.uuid(), role: roleRecordSchema })
    .passthrough(),
)
export const roleUsersSchema = z.array(
  z
    .object({
      UserId: z.uuid(),
      RoleId: z.uuid(),
      user: z
        .object({
          Id: z.uuid(),
          Email: z.email(),
          FirstName: z.string(),
          MiddleName: z.string().nullable(),
          LastName: z.string(),
          IsActive: z.boolean(),
        })
        .passthrough(),
    })
    .passthrough(),
)
export const membershipModeSchema = z
  .enum(['replace', 'add', 'remove'])
  .default('replace')
export const roleIdsSchema = z.object({
  Mode: membershipModeSchema,
  RoleIds: z.array(z.uuid()).max(100),
})
export const userIdsSchema = z.object({
  Mode: membershipModeSchema,
  UserIds: z.array(z.uuid()).max(500),
})
export const idSchema = z.uuid()
export const permissionKeysSchema = z.array(z.string())
export type RoleGroup = z.infer<typeof roleGroupSchema>
export type UserGroup = z.infer<typeof userGroupSchema>
export type Assignment = z.infer<typeof assignmentSchema>
export type PermissionQuery = z.input<typeof permissionQuerySchema>

export const permissionPageQuerySchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(254).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})
const pageMetadataSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  hasMore: z.boolean(),
  nextPage: z.number().int().positive().optional(),
})
export const roleListSchema = pageMetadataSchema
  .extend({ items: z.array(roleSummarySchema) })
  .passthrough()
export const roleUsersPageSchema = pageMetadataSchema
  .extend({ items: roleUsersSchema })
  .passthrough()
export const userRolesPageSchema = pageMetadataSchema
  .extend({ items: userRolesSchema })
  .passthrough()
export const availablePermissionsPageSchema = pageMetadataSchema
  .extend({ items: permissionKeysSchema })
  .passthrough()
export const permissionRowsSchema = z.array(permissionRowSchema)
export type PermissionPageQuery = z.input<typeof permissionPageQuerySchema>
export type MembershipMode = z.input<typeof membershipModeSchema>
