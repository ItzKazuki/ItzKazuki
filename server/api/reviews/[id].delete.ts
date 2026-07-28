import { z } from 'zod'

const idSchema = z.coerce.number().int().positive()

export default defineApiHandler(async (event) => {
  const user = await requireUser(event)
  const id = idSchema.parse(getRouterParam(event, 'id'))

  const review = await getReviewById(event, id)
  if (!review) throw new ApiError(404, 'Review not found')

  const canDelete = review.user_id === user.id || isOwner(event, user)
  if (!canDelete) throw new ApiError(403, 'Not allowed to delete this review')

  await deleteReview(event, id)

  setResponseStatus(event, 204)
  return null
})
