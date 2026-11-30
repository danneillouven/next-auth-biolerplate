import { NextRequest, NextResponse } from 'next/server'
import { accessCookie, refreshCookie, apiUrl } from '@/lib/server-session'
import { tokenResponseSchema, accessTokenExpirySchema } from '@/schema/auth.schema'
const id = '[0-9a-fA-F-]{36}'
const routes: [RegExp, string[]][] = [
  [/^auth\/(login|refresh|logout|change-password|accept-terms-policy)$/, ['POST']],
  [/^auth\/(check|profile)$/, ['GET']],
  [new RegExp(`^auth/reset-password/${id}$`), ['PATCH']],
  [
    /^auth\/(password\/(forgot|reset)|verify-email|verification-email|register)$/,
    ['POST'],
  ],
  [/^auth\/password$/, ['PATCH']],
  [/^profiles\/me$/, ['GET', 'PATCH']],
  [/^users\/upload-profile-picture$/, ['POST']],
  [new RegExp(`^users/${id}/profile-picture$`), ['GET']],
  [/^users$/, ['GET', 'POST']]
  ,[/^users\/archived$/, ['GET']],
  [new RegExp(`^users/${id}$`), ['GET', 'PATCH', 'DELETE']],
  [new RegExp(`^users/(archive|unarchive)/${id}$`), ['PATCH']],
  [/^permissions$/, ['GET', 'POST']],
  [/^permissions\/(available|roles)$/, ['GET']],
  [new RegExp(`^permissions/roles/${id}$`), ['GET', 'DELETE']],
  [
    new RegExp(`^permissions/(roles/${id}/users|users/${id}/roles)$`),
    ['GET', 'PUT'],
  ],
]
function error(status: number, code: string, title: string) {
  return NextResponse.json(
    { status, code, title },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}
function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  }
}
function clear(response: NextResponse) {
  response.cookies.set(accessCookie, '', cookieOptions(0))
  response.cookies.set(refreshCookie, '', cookieOptions(0))
  return response
}
async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join('/')
  if (
    !routes.some(
      ([pattern, methods]) =>
        pattern.test(path) && methods.includes(request.method),
    )
  )
    return error(404, 'not_found', 'Endpoint not found')
  if (!['GET', 'HEAD'].includes(request.method)) {
    const expected = process.env.APP_ORIGIN || new URL(request.url).origin
    if (request.headers.get('origin') !== expected)
      return error(403, 'origin_not_allowed', 'Request origin not allowed')
  }
  const login = path === 'auth/login',
    refresh = path === 'auth/refresh',
    logout = path === 'auth/logout'
  const publicRoute =
    login ||
    refresh ||
    path === 'auth/check' ||
    /^auth\/(password\/(forgot|reset)|verify-email|verification-email|register)$/.test(
      path,
    )
  let access = request.cookies.get(accessCookie)?.value
  let body: unknown
  let multipartBody: Uint8Array<ArrayBuffer> | undefined
  const contentType = request.headers.get('content-type') || 'application/json'
  const multipart = contentType.toLowerCase().startsWith('multipart/form-data;')
  try {
    if (request.method !== 'GET') {
      const limit = multipart && path === 'users/upload-profile-picture' ? 5 * 1024 * 1024 + 65536 : 16384
      const reader = request.body?.getReader()
      const chunks: Uint8Array[] = []
      let size = 0
      if (reader) while (true) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) {
          await reader.cancel()
          return error(413, 'payload_too_large', 'Payload too large')
        }
        chunks.push(value)
      }
      const bytes = new Uint8Array(size)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
      if (multipart) multipartBody = bytes
      else { const text = new TextDecoder().decode(bytes); body = text ? JSON.parse(text) : {} }
    }
  } catch {
    return error(400, 'invalid_json', 'Invalid JSON')
  }
  if (!publicRoute && !access && !logout)
    return error(401, 'invalid_access_token', 'Sign in required')
  let refreshToken = request.cookies.get(refreshCookie)?.value
  if (refresh || logout) {
    if (!refreshToken)
      return logout ? clear(NextResponse.json({message:'Logged out successfully'})) : clear(error(401, 'invalid_refresh_token', 'Session expired'))
    body = {}
  }
  try {
    const upstream = await fetch(
      `${apiUrl(path)}${request.nextUrl.search}`,
      {
        method: request.method,
        headers: {
          'Content-Type': multipart ? contentType : 'application/json',
          ...(process.env.API_KEY ? { 'x-api-key': process.env.API_KEY } : {}),
          Origin: request.headers.get('origin') || process.env.APP_ORIGIN || new URL(request.url).origin,
          ...((refresh || logout) && refreshToken ? { Cookie: `refreshToken=${encodeURIComponent(refreshToken)}` } : {}),
          ...(access ? { Authorization: `Bearer ${access}` } : {}),
        },
        ...((body === undefined && multipartBody === undefined) ? {} : { body: multipartBody ?? JSON.stringify(body) }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      },
    )
    if ((login || refresh) && upstream.ok) {
      const session = tokenResponseSchema.parse(await upstream.json())
      if (typeof session.token !== 'string') throw new Error('Invalid session')
      const refreshHeader = upstream.headers.getSetCookie().find(value => value.startsWith('refreshToken='))
      const nextRefresh = refreshHeader?.split(';', 1)[0].slice('refreshToken='.length)
      if (!nextRefresh) throw new Error('Missing upstream refresh cookie')
      const payload = accessTokenExpirySchema.parse(JSON.parse(Buffer.from(session.token.split('.')[1] || '', 'base64url').toString('utf8')))
      const accessAge = Math.max(1, Math.min(3600, payload.exp - Math.floor(Date.now() / 1000)))
      const refreshAge = Math.max(1, Math.min(90 * 86400, Number(refreshHeader?.match(/;\s*Max-Age=(\d+)/i)?.[1] || 7 * 86400)))
      const response = NextResponse.json(
        { authenticated: true },
        { headers: { 'Cache-Control': 'no-store' } },
      )
      response.cookies.set(
        accessCookie,
        session.token,
        cookieOptions(accessAge),
      )
      response.cookies.set(
        refreshCookie,
        decodeURIComponent(nextRefresh),
        cookieOptions(refreshAge),
      )
      return response
    }
    if (logout && (upstream.ok || [401,403].includes(upstream.status))) return clear(NextResponse.json({message:'Logged out successfully'}, {headers:{'Cache-Control':'no-store'}}))
    const response = new NextResponse(
      upstream.status === 204 ? null : await upstream.text(),
      {
        status: upstream.status,
        headers: {
          'Content-Type':
            upstream.headers.get('content-type') ?? 'application/json',
          'Cache-Control': 'no-store',
          ...(upstream.headers.has('retry-after')
            ? { 'Retry-After': upstream.headers.get('retry-after')! }
            : {}),
        },
      },
    )
    if (
      logout ||
      (refresh && [401, 403].includes(upstream.status)) ||
      (upstream.ok &&
        (path === 'auth/change-password' || path === 'auth/password' || path === 'auth/password/reset'))
    )
      clear(response)
    return response
  } catch {
    return error(
      503,
      'service_unavailable',
      'API unavailable. Please try again.',
    )
  }
}
export {
  handler as GET,
  handler as POST,
  handler as PATCH,
  handler as PUT,
  handler as DELETE,
}
