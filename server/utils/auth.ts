import type { H3Event } from 'h3'
import { ApiError } from './api-error'
import { getUserById, type UserRow } from './db'
import { getUserSession } from './session'

export async function getCurrentUser(event: H3Event): Promise<UserRow | null> {
  const session = await getUserSession(event)
  if (!session) return null
  return getUserById(event, session.userId)
}

export async function requireUser(event: H3Event): Promise<UserRow> {
  const user = await getCurrentUser(event)
  if (!user) throw new ApiError(401, 'Login required')
  return user
}

export function isOwner(event: H3Event, user: UserRow): boolean {
  const env = event.context.cloudflare.env
  if (user.provider === 'github') {
    return Boolean(env.GITHUB_OWNER_ID) && user.provider_user_id === env.GITHUB_OWNER_ID
  }
  if (user.provider === 'gitlab') {
    return Boolean(env.GITLAB_OWNER_ID) && user.provider_user_id === env.GITLAB_OWNER_ID
  }
  return false
}

export async function requireOwner(event: H3Event): Promise<UserRow> {
  const user = await requireUser(event)
  if (!isOwner(event, user)) throw new ApiError(403, 'Owner only')
  return user
}
