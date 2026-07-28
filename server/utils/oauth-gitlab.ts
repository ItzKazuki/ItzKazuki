import type { H3Event } from 'h3'
import { ApiError } from './api-error'

const AUTHORIZE_URL = 'https://gitlab.com/oauth/authorize'
const TOKEN_URL = 'https://gitlab.com/oauth/token'
const USER_URL = 'https://gitlab.com/api/v4/user'

export function gitlabAuthorizeUrl(event: H3Event, redirectUri: string, state: string) {
  const env = event.context.cloudflare.env
  const url = new URL(AUTHORIZE_URL)
  url.searchParams.set('client_id', env.GITLAB_CLIENT_ID)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'read_user')
  url.searchParams.set('state', state)
  return url.toString()
}

export async function gitlabExchangeCode(event: H3Event, code: string, redirectUri: string) {
  const env = event.context.cloudflare.env
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: env.GITLAB_CLIENT_ID,
      client_secret: env.GITLAB_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri
    })
  })
  const data = (await res.json()) as { access_token?: string; error_description?: string }
  if (!res.ok || !data.access_token) {
    throw new ApiError(502, data.error_description || 'Failed to exchange GitLab authorization code')
  }
  return data.access_token
}

export async function gitlabFetchProfile(accessToken: string) {
  const res = await fetch(USER_URL, {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  if (!res.ok) throw new ApiError(502, 'Failed to fetch GitLab profile')
  const data = (await res.json()) as { id: number; username: string; avatar_url: string | null }
  return {
    providerUserId: String(data.id),
    username: data.username,
    avatarUrl: data.avatar_url
  }
}
