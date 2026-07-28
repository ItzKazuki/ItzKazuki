export default defineApiHandler(async (event) => {
  const key = getRouterParam(event, 'key')
  if (!key) throw new ApiError(400, 'Missing image key')

  const object = await event.context.cloudflare.env.PROJECT_IMAGES.get(key)
  if (!object) throw new ApiError(404, 'Image not found')

  setResponseHeader(event, 'Content-Type', object.httpMetadata?.contentType ?? 'application/octet-stream')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  return sendStream(event, object.body)
})
