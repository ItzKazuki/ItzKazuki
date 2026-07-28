import { z } from 'zod'

const idSchema = z.coerce.number().int().positive()

export default defineApiHandler(async (event) => {
  await requireOwner(event)
  const id = idSchema.parse(getRouterParam(event, 'id'))

  const project = await getProjectById(event, id)
  if (!project) throw new ApiError(404, 'Project not found')

  await deleteProject(event, id)

  if (project.image_key) {
    await event.context.cloudflare.env.PROJECT_IMAGES.delete(project.image_key)
  }

  setResponseStatus(event, 204)
  return null
})
