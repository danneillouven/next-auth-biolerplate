import axios from 'axios'
import { ZodError } from 'zod'
export type ViewMode = 'list' | 'grid' | 'table'
export function getApiErrorMessage(error: unknown) {
  if (error instanceof ZodError)
    return error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
  if (axios.isAxiosError(error))
    return (
      error.response?.data?.title ||
      'Unable to reach the API. Please try again.'
    )
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}
export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
export function formatNullable(value: string | null | undefined) {
  return value || '-'
}
