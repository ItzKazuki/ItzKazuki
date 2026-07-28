export default defineApiHandler(async (event) => {
  await destroyUserSession(event)
  setResponseStatus(event, 204)
  return null
})
