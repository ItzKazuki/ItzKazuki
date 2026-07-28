import { z } from 'zod'

const idSchema = z.coerce.number().int().positive()

export default defineApiHandler(async (event) => {
  await requireOwner(event)
  const id = idSchema.parse(getRouterParam(event, 'id'))

  const deleted = await deleteProject(event, id)
  if (!deleted) throw new ApiError(404, 'Project not found')

  setResponseStatus(event, 204)
  return null
})
