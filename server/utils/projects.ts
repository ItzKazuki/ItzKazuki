/// <reference types="@cloudflare/workers-types" />
import type { H3Event } from 'h3'
import type { ProjectDetail, ProjectSummary, ReviewSummary } from '#shared/types'
import { ApiError } from './api-error'
import { useDB } from './db'
import { slugify } from './slug'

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

export async function getProjectWithStatsById(event: H3Event, id: number): Promise<ProjectWithStatsRow | null> {
  const db = useDB(event)
  return db.prepare(`${PROJECT_STATS_SELECT} WHERE p.id = ?1 GROUP BY p.id`).bind(id).first<ProjectWithStatsRow>()
}

export async function getProjectById(event: H3Event, id: number): Promise<ProjectRow | null> {
  const db = useDB(event)
  return db.prepare('SELECT * FROM projects WHERE id = ?1').bind(id).first<ProjectRow>()
}

/** Slugifies the title and appends `-2`, `-3`, ... on collision until unique. */
export async function generateUniqueSlug(event: H3Event, title: string): Promise<string> {
  const db = useDB(event)
  const base = slugify(title)
  let slug = base
  let suffix = 2
  while (await db.prepare('SELECT 1 FROM projects WHERE slug = ?1').bind(slug).first()) {
    slug = `${base}-${suffix}`
    suffix++
  }
  return slug
}

export interface CreateProjectInput {
  title: string
  slug: string
  description: string
  repoUrl: string | null
  demoUrl: string | null
}

export async function createProject(event: H3Event, input: CreateProjectInput): Promise<ProjectRow> {
  const db = useDB(event)
  const project = await db
    .prepare(
      `INSERT INTO projects (title, slug, description, repo_url, demo_url)
       VALUES (?1, ?2, ?3, ?4, ?5)
       RETURNING *`
    )
    .bind(input.title, input.slug, input.description, input.repoUrl, input.demoUrl)
    .first<ProjectRow>()

  if (!project) throw new ApiError(500, 'Failed to create project')
  return project
}

export interface UpdateProjectInput {
  title?: string
  description?: string
  repoUrl?: string | null
  demoUrl?: string | null
  imageKey?: string
}

export async function updateProject(event: H3Event, id: number, input: UpdateProjectInput): Promise<ProjectRow | null> {
  const db = useDB(event)

  const setClauses: string[] = ['updated_at = CURRENT_TIMESTAMP']
  const values: unknown[] = []
  let paramIndex = 1

  if (input.title !== undefined) {
    setClauses.push(`title = ?${paramIndex}`)
    values.push(input.title)
    paramIndex++
  }
  if (input.description !== undefined) {
    setClauses.push(`description = ?${paramIndex}`)
    values.push(input.description)
    paramIndex++
  }
  if (input.repoUrl !== undefined) {
    setClauses.push(`repo_url = ?${paramIndex}`)
    values.push(input.repoUrl)
    paramIndex++
  }
  if (input.demoUrl !== undefined) {
    setClauses.push(`demo_url = ?${paramIndex}`)
    values.push(input.demoUrl)
    paramIndex++
  }
  if (input.imageKey !== undefined) {
    setClauses.push(`image_key = ?${paramIndex}`)
    values.push(input.imageKey)
    paramIndex++
  }

  values.push(id)

  return db
    .prepare(`UPDATE projects SET ${setClauses.join(', ')} WHERE id = ?${paramIndex} RETURNING *`)
    .bind(...values)
    .first<ProjectRow>()
}

export async function deleteProject(event: H3Event, id: number): Promise<boolean> {
  const db = useDB(event)
  const result = await db.prepare('DELETE FROM projects WHERE id = ?1').bind(id).run()
  return result.meta.changes > 0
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
    imageUrl: row.image_key ? `/api/images/${row.image_key}` : null,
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
    userId: row.user_id,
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
