import type { ProjectDetail } from '#shared/types'

export default defineApiHandler(async (event): Promise<{ project: ProjectDetail }> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw new ApiError(400, 'Missing project slug')

  const project = await getProjectBySlug(event, slug)
  if (!project) throw new ApiError(404, 'Project not found')

  const reviews = await listReviewsForProject(event, project.id)
  return { project: toProjectDetail(project, reviews) }
})
