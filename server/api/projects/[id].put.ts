import { z } from 'zod'
import type { ProjectSummary } from '#shared/types'

const idSchema = z.coerce.number().int().positive()

const bodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).optional(),
    repoUrl: z.url().nullable().optional(),
    demoUrl: z.url().nullable().optional()
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' })

export default defineApiHandler(async (event): Promise<{ project: ProjectSummary }> => {
  await requireOwner(event)
  const id = idSchema.parse(getRouterParam(event, 'id'))
  const body = bodySchema.parse(await readBody(event))

  const existing = await getProjectById(event, id)
  if (!existing) throw new ApiError(404, 'Project not found')

  await updateProject(event, id, body)

  const withStats = await getProjectWithStatsById(event, id)
  if (!withStats) throw new ApiError(500, 'Failed to load updated project')

  return { project: toProjectSummary(withStats) }
})
