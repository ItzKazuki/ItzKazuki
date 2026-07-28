import type { H3Event } from 'h3'
import { ApiError } from './api-error'

const AUTHORIZE_URL = 'https://github.com/login/oauth/authorize'
const TOKEN_URL = 'https://github.com/login/oauth/access_token'
const USER_URL = 'https://api.github.com/user'

export function githubAuthorizeUrl(event: H3Event, redirectUri: string, state: string) {
  const env = event.context.cloudflare.env
  const url = new URL(AUTHORIZE_URL)
  url.searchParams.set('client_id', env.GITHUB_CLIENT_ID)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('scope', 'read:user')
  url.searchParams.set('state', state)
  return url.toString()
}

export async function githubExchangeCode(event: H3Event, code: string, redirectUri: string) {
  const env = event.context.cloudflare.env
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri
    })
  })
  const data = (await res.json()) as { access_token?: string; error_description?: string }
  if (!res.ok || !data.access_token) {
    throw new ApiError(502, data.error_description || 'Failed to exchange GitHub authorization code')
  }
  return data.access_token
}

export async function githubFetchProfile(accessToken: string) {
  const res = await fetch(USER_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'itzkazukilabs-backend',
      Accept: 'application/vnd.github+json'
    }
  })
  if (!res.ok) throw new ApiError(502, 'Failed to fetch GitHub profile')
  const data = (await res.json()) as { id: number; login: string; avatar_url: string | null }
  return {
    providerUserId: String(data.id),
    username: data.login,
    avatarUrl: data.avatar_url
  }
}
