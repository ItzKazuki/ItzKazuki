/// <reference types="@cloudflare/workers-types" />
import type { H3Event } from 'h3'
import type { ProjectDetail, ProjectSummary, ReviewSummary } from '#shared/types'
import { useDB } from './db'

export interface ProjectRow {
  id: number
  title: string
  slug: string
  description: string
  image_key: string | null
  repo_url: string | null
  demo_url: string | null
  created_at: string
  updated_at: string
}

export interface ProjectWithStatsRow extends ProjectRow {
  avg_rating: number
  review_count: number
}

export interface ReviewWithUserRow {
  id: number
  project_id: number
  user_id: number
  rating: number
  comment: string
  created_at: string
  updated_at: string
  username: string
  avatar_url: string | null
}

const PROJECT_STATS_SELECT = `
  SELECT p.*, COALESCE(AVG(r.rating), 0) AS avg_rating, COUNT(r.id) AS review_count
  FROM projects p
  LEFT JOIN reviews r ON r.project_id = p.id
`

export async function listProjects(event: H3Event): Promise<ProjectWithStatsRow[]> {
  const db = useDB(event)
  const { results } = await db
    .prepare(`${PROJECT_STATS_SELECT} GROUP BY p.id ORDER BY p.created_at DESC`)
    .all<ProjectWithStatsRow>()
  return results
}

export async function getProjectBySlug(event: H3Event, slug: string): Promise<ProjectWithStatsRow | null> {
  const db = useDB(event)
  return db.prepare(`${PROJECT_STATS_SELECT} WHERE p.slug = ?1 GROUP BY p.id`).bind(slug).first<ProjectWithStatsRow>()
}

export async function listReviewsForProject(event: H3Event, projectId: number): Promise<ReviewWithUserRow[]> {
  const db = useDB(event)
  const { results } = await db
    .prepare(
      `SELECT r.*, u.username, u.avatar_url
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.project_id = ?1
       ORDER BY r.created_at DESC`
    )
    .bind(projectId)
    .all<ReviewWithUserRow>()
  return results
}

export function toProjectSummary(row: ProjectWithStatsRow): ProjectSummary {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    imageKey: row.image_key,
    repoUrl: row.repo_url,
    demoUrl: row.demo_url,
    avgRating: row.avg_rating,
    reviewCount: row.review_count,
    createdAt: row.created_at
  }
}

export function toReviewSummary(row: ReviewWithUserRow): ReviewSummary {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
    username: row.username,
    avatarUrl: row.avatar_url
  }
}

export function toProjectDetail(project: ProjectWithStatsRow, reviews: ReviewWithUserRow[]): ProjectDetail {
  return {
    ...toProjectSummary(project),
    reviews: reviews.map(toReviewSummary)
  }
}
