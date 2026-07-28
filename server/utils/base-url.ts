import { getRequestURL, type H3Event } from 'h3'

/**
 * Prefer the explicit PUBLIC_URL env var (matches what's registered as the
 * OAuth app's callback URL) and fall back to the incoming request's origin
 * for local dev convenience.
 */
export function getBaseUrl(event: H3Event) {
  const publicUrl = event.context.cloudflare.env.PUBLIC_URL
  if (publicUrl) return publicUrl.replace(/\/+$/, '')
  const url = getRequestURL(event)
  return `${url.protocol}//${url.host}`
}
