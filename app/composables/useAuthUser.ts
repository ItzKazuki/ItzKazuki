import type { AuthUserSummary } from '#shared/types'

export function useAuthUser() {
  return useFetch<{ user: AuthUserSummary | null }>('/api/auth/me', { key: 'auth-me' })
}
