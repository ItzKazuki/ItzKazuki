import { z } from 'zod'
import type { ProjectSummary } from '#shared/types'

const idSchema = z.coerce.number().int().positive()

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
}

const MAX_SIZE_BYTES = 5 * 1024 * 1024

export default defineApiHandler(async (event): Promise<{ project: ProjectSummary }> => {
  await requireOwner(event)
  const id = idSchema.parse(getRouterParam(event, 'id'))

  const project = await getProjectById(event, id)
  if (!project) throw new ApiError(404, 'Project not found')

  const parts = await readMultipartFormData(event)
  const file = parts?.find((part) => part.name === 'image' && part.filename)
  if (!file) throw new ApiError(400, 'Missing "image" file field')

  const ext = ALLOWED_TYPES[file.type ?? '']
  if (!ext) throw new ApiError(400, 'Only jpg, png, or webp images are allowed')

  if (file.data.byteLength > MAX_SIZE_BYTES) {
    throw new ApiError(400, 'Image must be 5MB or smaller')
  }

  const bucket = event.context.cloudflare.env.PROJECT_IMAGES
  const key = `project-${id}-${crypto.randomUUID()}.${ext}`
  await bucket.put(key, file.data, { httpMetadata: { contentType: file.type } })

  if (project.image_key) {
    await bucket.delete(project.image_key)
  }

  await updateProject(event, id, { imageKey: key })

  const withStats = await getProjectWithStatsById(event, id)
  if (!withStats) throw new ApiError(500, 'Failed to load updated project')

  return { project: toProjectSummary(withStats) }
})
