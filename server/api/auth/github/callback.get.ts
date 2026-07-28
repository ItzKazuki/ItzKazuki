import { z } from 'zod'

const querySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1)
})

export default defineApiHandler(async (event) => {
  const { code, state } = querySchema.parse(getQuery(event))
  verifyOAuthState(event, 'github', state)

  const redirectUri = `${getBaseUrl(event)}/api/auth/github/callback`
  const accessToken = await githubExchangeCode(event, code, redirectUri)
  const profile = await githubFetchProfile(accessToken)
  const user = await upsertUser(event, {
    provider: 'github',
    providerUserId: profile.providerUserId,
    username: profile.username,
    avatarUrl: profile.avatarUrl
  })
  await createUserSession(event, user.id)

  return sendRedirect(event, getBaseUrl(event) + '/')
})
