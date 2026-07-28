import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'
import { ApiError } from './api-error'
import type { AuthProvider } from './db'

const isProd = process.env.NODE_ENV === 'production'

function cookieName(provider: AuthProvider) {
  return `oauth_state_${provider}`
}

/** Random per-attempt token stored in a short-lived cookie, echoed back by the
 *  provider as `state` — protects the callback from CSRF. */
export function setOAuthState(event: H3Event, provider: AuthProvider): string {
  const state = crypto.randomUUID()
  setCookie(event, cookieName(provider), state, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 600 // 10 minutes
  })
  return state
}

export function verifyOAuthState(event: H3Event, provider: AuthProvider, stateFromQuery: string) {
  const name = cookieName(provider)
  const expected = getCookie(event, name)
  deleteCookie(event, name, { path: '/' })
  if (!expected || expected !== stateFromQuery) {
    throw new ApiError(400, 'Invalid or expired OAuth state')
  }
}
