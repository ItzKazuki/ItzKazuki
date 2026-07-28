export default defineEventHandler((event) => {
  const state = setOAuthState(event, 'gitlab')
  const redirectUri = `${getBaseUrl(event)}/api/auth/gitlab/callback`
  return sendRedirect(event, gitlabAuthorizeUrl(event, redirectUri, state))
})
