import { z } from 'zod'
export const roleSummarySchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    description: z.string().nullable(),
  })
  .passthrough()
export const authUserSchema = z
  .object({
    loggedIn: z.literal(true),
    id: z.uuid(),
    email: z.email(),
    firstName: z.string(),
    middleName: z.string().nullable(),
    lastName: z.string(),
    username: z.string().nullable(),
    contactNumber: z.string().nullable(),
    profilePicturePath: z.string().nullable(),
    isAdmin: z.boolean(),
    changePassword: z.boolean(),
    isTermsAccepted: z.boolean(),
    isPrivacyAccepted: z.boolean(),
    roles: z.array(roleSummarySchema),
    permissions: z.array(z.string()),
    routes: z.array(z.string()),
    message: z.string(),
  })
  .passthrough()
export const checkSchema = z.discriminatedUnion('loggedIn', [
  authUserSchema,
  z
    .object({
      loggedIn: z.literal(false),
      routes: z.array(z.string()),
      message: z.string(),
    })
    .passthrough(),
])
// Client session state; the Node HTTP login contract is tokenResponseSchema.
export const sessionSchema = z.object({
  user: authUserSchema,
  access_token: z.string().optional(),
})
export const tokenResponseSchema = z.union([
  z.object({ token: z.string().min(1) }).passthrough(),
  z.object({ authenticated: z.literal(true) }).passthrough(),
])
export const messageSchema = z.object({ message: z.string() }).passthrough()
export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128)
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[0-9]/, 'Include a number')
  .regex(/[^A-Za-z0-9]/, 'Include a symbol')
export const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
})
export const emailSchema = z.object({ email: z.email() })
export const tokenSchema = z.object({ token: z.string().min(1).max(512) })
export const resetPasswordSchema = tokenSchema.extend({
  new_password: passwordSchema,
})
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
export const temporaryPasswordSchema = z
  .object({ newPassword: z.string().min(8) })
  .passthrough()
export const acceptedSchema = z
  .object({ accepted: z.literal(true) })
  .passthrough()
export type AuthUser = z.infer<typeof authUserSchema>
export type Session = z.infer<typeof sessionSchema>

export const termsPolicyResponseSchema = z.object({
  TermsAcceptedAt: z.iso.datetime(),
  PrivacyAcceptedAt: z.iso.datetime(),
}).passthrough()

export const accessTokenExpirySchema = z.object({ exp: z.number().int().positive() }).passthrough()
