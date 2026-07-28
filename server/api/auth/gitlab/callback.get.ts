import { z } from 'zod'

const querySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1)
})

export default defineApiHandler(async (event) => {
  const { code, state } = querySchema.parse(getQuery(event))
  verifyOAuthState(event, 'gitlab', state)

  const redirectUri = `${getBaseUrl(event)}/api/auth/gitlab/callback`
  const accessToken = await gitlabExchangeCode(event, code, redirectUri)
  const profile = await gitlabFetchProfile(accessToken)
  const user = await upsertUser(event, {
    provider: 'gitlab',
    providerUserId: profile.providerUserId,
    username: profile.username,
    avatarUrl: profile.avatarUrl
  })
  await createUserSession(event, user.id)

  return sendRedirect(event, getBaseUrl(event) + '/')
})
