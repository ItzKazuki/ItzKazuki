/// <reference types="@cloudflare/workers-types" />
import type { H3Event } from 'h3'
import { ApiError } from './api-error'
import { useDB } from './db'
import type { ReviewWithUserRow } from './projects'

export interface ReviewRow {
  id: number
  project_id: number
  user_id: number
  rating: number
  comment: string
  created_at: string
  updated_at: string
}

export async function getReviewById(event: H3Event, id: number): Promise<ReviewRow | null> {
  const db = useDB(event)
  return db.prepare('SELECT * FROM reviews WHERE id = ?1').bind(id).first<ReviewRow>()
}

export async function getReviewWithUserById(event: H3Event, id: number): Promise<ReviewWithUserRow | null> {
  const db = useDB(event)
  return db
    .prepare(
      `SELECT r.*, u.username, u.avatar_url
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.id = ?1`
    )
    .bind(id)
    .first<ReviewWithUserRow>()
}

/** One active review per (project, user) — re-submitting updates the existing row. */
export async function upsertReview(
  event: H3Event,
  input: { projectId: number; userId: number; rating: number; comment: string }
): Promise<ReviewRow> {
  const db = useDB(event)

  await db
    .prepare(
      `INSERT INTO reviews (project_id, user_id, rating, comment)
       VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (project_id, user_id)
       DO UPDATE SET rating = excluded.rating, comment = excluded.comment, updated_at = CURRENT_TIMESTAMP`
    )
    .bind(input.projectId, input.userId, input.rating, input.comment)
    .run()

  const review = await db
    .prepare('SELECT * FROM reviews WHERE project_id = ?1 AND user_id = ?2')
    .bind(input.projectId, input.userId)
    .first<ReviewRow>()

  if (!review) throw new ApiError(500, 'Failed to save review')
  return review
}

export async function deleteReview(event: H3Event, id: number): Promise<boolean> {
  const db = useDB(event)
  const result = await db.prepare('DELETE FROM reviews WHERE id = ?1').bind(id).run()
  return result.meta.changes > 0
}
