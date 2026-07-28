export default defineEventHandler((event) => {
  const state = setOAuthState(event, 'github')
  const redirectUri = `${getBaseUrl(event)}/api/auth/github/callback`
  return sendRedirect(event, githubAuthorizeUrl(event, redirectUri, state))
})
