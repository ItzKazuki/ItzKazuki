/// <reference types="@cloudflare/workers-types" />

declare global {
  interface Env {
    DB: D1Database
    PROJECT_IMAGES: R2Bucket
    SESSIONS: KVNamespace
    GITHUB_OWNER_ID: string
    GITLAB_OWNER_ID: string
    GITHUB_CLIENT_ID: string
    GITHUB_CLIENT_SECRET: string
    GITLAB_CLIENT_ID: string
    GITLAB_CLIENT_SECRET: string
    /** Optional override for the base URL used to build OAuth redirect_uris (falls back to the request origin). */
    PUBLIC_URL?: string
  }
}

declare module 'h3' {
  interface H3EventContext {
    cloudflare: {
      env: Env
      context: ExecutionContext
    }
  }
}

export {}
