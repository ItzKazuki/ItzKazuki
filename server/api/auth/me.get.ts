import type { AuthUserSummary } from '#shared/types'

export default defineApiHandler(async (event): Promise<{ user: AuthUserSummary | null }> => {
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
