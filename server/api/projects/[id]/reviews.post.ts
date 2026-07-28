import { z } from 'zod'
import type { ReviewSummary } from '#shared/types'

const idSchema = z.coerce.number().int().positive()

const bodySchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000)
})

export default defineApiHandler(async (event): Promise<{ review: ReviewSummary }> => {
  const user = await requireUser(event)
  const projectId = idSchema.parse(getRouterParam(event, 'id'))
  const body = bodySchema.parse(await readBody(event))

  const project = await getProjectById(event, projectId)
  if (!project) throw new ApiError(404, 'Project not found')

  const review = await upsertReview(event, {
    projectId,
    userId: user.id,
    rating: body.rating,
    comment: body.comment
  })

  const withUser = await getReviewWithUserById(event, review.id)
  if (!withUser) throw new ApiError(500, 'Failed to load review')

  return { review: toReviewSummary(withUser) }
})
