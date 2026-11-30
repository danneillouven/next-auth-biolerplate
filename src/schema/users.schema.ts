import { z } from 'zod'
import { passwordSchema } from '@/schema/auth.schema'
export const roleRecordSchema = z
  .object({
    Id: z.uuid(),
    Name: z.string(),
    Description: z.string().nullable(),
  })
  .passthrough()
export const userRoleSchema = z
  .object({ UserId: z.uuid(), RoleId: z.uuid(), role: roleRecordSchema })
  .passthrough()
export const userPermissionSchema = z
  .object({
    Id: z.uuid(),
    UserId: z.uuid(),
    Permission: z.string(),
    GrantedByUserId: z.uuid().nullable(),
    CreatedAt: z.string(),
  })
  .passthrough()
export const userSchema = z
  .object({
    Id: z.uuid(),
    FirstName: z.string(),
    MiddleName: z.string().nullable(),
    LastName: z.string(),
    Username: z.string().nullable(),
    Email: z.email(),
    ContactNumber: z.string().nullable(),
    ProfilePicturePath: z.string().nullable(),
    IsActive: z.boolean(),
    CreatedAt: z.string(),
    UpdatedAt: z.string(),
    EmailVerifiedAt: z.string().nullable(),
    LastSignInAt: z.string().nullable(),
    ChangePassword: z.boolean(),
    SystemRole: z.enum(['admin', 'user']),
    TermsAcceptedAt: z.iso.datetime().nullable(),
    PrivacyAcceptedAt: z.iso.datetime().nullable(),
    ArchivedAt: z.string().optional(),
    userRoles: z.array(userRoleSchema),
    userPermissions: z.array(userPermissionSchema),
  })
  .passthrough()
export const userListSchema = z
  .object({
    users: z.array(userSchema),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
    hasMore: z.boolean(),
    nextPage: z.number().optional(),
  })
  .passthrough()
export const userListQuerySchema = z.object({
  search: z.string().max(254).optional(),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  roleIds: z.array(z.uuid()).optional(),
  isActive: z.boolean().optional(),
})
const editableUserSchema = z.object({
  Email: z.email(),
  FirstName: z.string().trim().min(1).max(80),
  MiddleName: z.string().trim().max(80).nullable().optional(),
  LastName: z.string().trim().max(80),
  ContactNumber: z.string().nullable().optional(),
  ProfilePicturePath: z
    .union([
      z.literal(''),
      z.url().refine((value) => value.startsWith('https:'), 'Use an HTTPS URL'),
    ])
    .nullable(),
  SystemRole: z.enum(['admin', 'user']).optional(),
  IsActive: z.boolean().optional(),
  RoleId: z.uuid().optional(),
  Permissions: z.array(z.string()).optional(),
})
export const createUserSchema = editableUserSchema.extend({
  Password: passwordSchema.nullable().optional(),
})
export const updateUserSchema = editableUserSchema
  .partial()
  .extend({ Password: passwordSchema.optional() })
export type User = z.infer<typeof userSchema>
export type UserListQuery = z.input<typeof userListQuerySchema>

export const profilePictureSchema = z.object({ url: z.url().nullable() }).passthrough()
export const uploadedProfilePictureSchema = z.object({ message: z.string(), url: z.url() }).passthrough()
export const profilePictureFileSchema = z.instanceof(File).refine(file => file.size <= 5 * 1024 * 1024, 'Maximum file size is 5 MB').refine(file => file.type.startsWith('image/'), 'Only image files are allowed')
