export default defineApiHandler(async (event) => {
  const user = await getCurrentUser(event)
  if (!user) return { user: null }

  return {
    user: {
      id: user.id,
      provider: user.provider,
      username: user.username,
      avatarUrl: user.avatar_url,
      isOwner: isOwner(event, user)
    }
  }
})
