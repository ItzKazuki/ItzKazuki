import type { ProjectSummary } from '#shared/types'

export default defineApiHandler(async (event): Promise<{ projects: ProjectSummary[] }> => {
  const projects = await listProjects(event)
  return { projects: projects.map(toProjectSummary) }
})
