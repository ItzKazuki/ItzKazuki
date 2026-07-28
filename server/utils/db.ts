/// <reference types="@cloudflare/workers-types" />
import type { H3Event } from 'h3'
import { ApiError } from './api-error'

export type AuthProvider = 'github' | 'gitlab'

export interface UserRow {
  id: number
  provider: AuthProvider
  provider_user_id: string
  username: string
  avatar_url: string | null
  created_at: string
}

export function useDB(event: H3Event): D1Database {
  return event.context.cloudflare.env.DB
}

export async function upsertUser(
  event: H3Event,
  params: { provider: AuthProvider; providerUserId: string; username: string; avatarUrl: string | null }
): Promise<UserRow> {
  const db = useDB(event)

  await db
    .prepare(
      `INSERT INTO users (provider, provider_user_id, username, avatar_url)
       VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (provider, provider_user_id)
       DO UPDATE SET username = excluded.username, avatar_url = excluded.avatar_url`
    )
    .bind(params.provider, params.providerUserId, params.username, params.avatarUrl)
    .run()

  const user = await db
    .prepare('SELECT * FROM users WHERE provider = ?1 AND provider_user_id = ?2')
    .bind(params.provider, params.providerUserId)
    .first<UserRow>()

  if (!user) throw new ApiError(500, 'Failed to upsert user')
  return user
}

export async function getUserById(event: H3Event, id: number): Promise<UserRow | null> {
  const db = useDB(event)
  return db.prepare('SELECT * FROM users WHERE id = ?1').bind(id).first<UserRow>()
}
