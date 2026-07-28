import { deleteCookie, getCookie, setCookie, type H3Event } from 'h3'

const SESSION_COOKIE = 'session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days
const isProd = process.env.NODE_ENV === 'production'

interface UserSessionData {
  userId: number
}

function sessionKey(sessionId: string) {
  return `session:${sessionId}`
}

export async function createUserSession(event: H3Event, userId: number) {
  const sessionId = crypto.randomUUID()
  const data: UserSessionData = { userId }
  await event.context.cloudflare.env.SESSIONS.put(sessionKey(sessionId), JSON.stringify(data), {
    expirationTtl: SESSION_TTL_SECONDS
  })
  setCookie(event, SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  })
}

export async function getUserSession(event: H3Event): Promise<UserSessionData | null> {
  const sessionId = getCookie(event, SESSION_COOKIE)
  if (!sessionId) return null
  const raw = await event.context.cloudflare.env.SESSIONS.get(sessionKey(sessionId))
  if (!raw) return null
  return JSON.parse(raw) as UserSessionData
}

export async function destroyUserSession(event: H3Event) {
  const sessionId = getCookie(event, SESSION_COOKIE)
  if (sessionId) {
    await event.context.cloudflare.env.SESSIONS.delete(sessionKey(sessionId))
  }
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}
