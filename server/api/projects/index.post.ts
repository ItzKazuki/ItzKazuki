import { z } from 'zod'
import type { ProjectSummary } from '#shared/types'

const bodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1),
  repoUrl: z.url().nullable().optional(),
  demoUrl: z.url().nullable().optional()
})

export default defineApiHandler(async (event): Promise<{ project: ProjectSummary }> => {
  await requireOwner(event)
  const body = bodySchema.parse(await readBody(event))

  const slug = await generateUniqueSlug(event, body.title)
  const project = await createProject(event, {
    title: body.title,
    slug,
    description: body.description,
    repoUrl: body.repoUrl ?? null,
    demoUrl: body.demoUrl ?? null
  })

  const withStats = await getProjectWithStatsById(event, project.id)
  if (!withStats) throw new ApiError(500, 'Failed to load created project')

  setResponseStatus(event, 201)
  return { project: toProjectSummary(withStats) }
})
