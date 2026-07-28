# Project backend — setup

Backend for the website-review project: Nuxt 4 server routes (Nitro) deployed to Cloudflare Workers, using D1, R2 and KV.

## Install

```bash
pnpm install
```

## 1. Create the Cloudflare resources

```bash
pnpm wrangler login

# D1 database — copy the returned database_id into wrangler.toml
pnpm wrangler d1 create itzkazukilabs-db

# R2 bucket for project images
pnpm wrangler r2 bucket create itzkazukilabs-project-images

# KV namespace for sessions — copy the returned id into wrangler.toml
pnpm wrangler kv namespace create SESSIONS
```

Paste the generated `database_id` and KV `id` into the matching `[[d1_databases]]` / `[[kv_namespaces]]` blocks in [`wrangler.toml`](wrangler.toml), and fill in `GITHUB_OWNER_ID`/`GITLAB_OWNER_ID` under `[vars]` (the numeric OAuth account id of the owner, not the username).

## 2. Apply the D1 migrations

```bash
pnpm db:migrate:local   # local dev (sqlite file under .wrangler/)
pnpm db:migrate:remote  # applies against the real D1 database
```

Migration files live in [`server/database/migrations`](server/database/migrations).

## 3. Configure secrets

Copy [`.dev.vars.example`](.dev.vars.example) to `.dev.vars` (gitignored) and fill it in for local development:

```bash
cp .dev.vars.example .dev.vars
```

For production, set the same names via `wrangler secret put <NAME>` (never commit real secrets or put them in `wrangler.toml`):

```bash
pnpm wrangler secret put GITHUB_CLIENT_ID
pnpm wrangler secret put GITHUB_CLIENT_SECRET
pnpm wrangler secret put GITLAB_CLIENT_ID
pnpm wrangler secret put GITLAB_CLIENT_SECRET
```

## 4. Register the OAuth apps

**GitHub** — [github.com/settings/developers](https://github.com/settings/developers) → New OAuth App:
- Homepage URL: your deployed URL (or `http://localhost:3000` for local dev)
- Authorization callback URL: `<your-url>/api/auth/github/callback`
- Copy the Client ID / generate a Client Secret into `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`

**GitLab** — [gitlab.com/-/user_settings/applications](https://gitlab.com/-/user_settings/applications) → New application:
- Redirect URI: `<your-url>/api/auth/gitlab/callback`
- Scopes: `read_user`
- Copy the Application ID / Secret into `GITLAB_CLIENT_ID` / `GITLAB_CLIENT_SECRET`

## Auth endpoints

- `GET /api/auth/github` / `GET /api/auth/gitlab` — redirects to the provider's authorize page
- `GET /api/auth/github/callback` / `GET /api/auth/gitlab/callback` — exchanges the code, upserts the user, creates a session, redirects to `/`
- `GET /api/auth/me` — `{ user: null }` or the current session's user (includes `isOwner`)
- `POST /api/auth/logout` — clears the session

The session id is stored in an httpOnly cookie and looked up in the `SESSIONS` KV namespace; `GITHUB_OWNER_ID`/`GITLAB_OWNER_ID` (set in `wrangler.toml`) decide who is treated as the project owner.

## Project endpoints

- `GET /api/projects` — list all projects (public), with `avgRating`/`reviewCount`
- `GET /api/projects/:id` — detail + reviews (public); `:id` accepts the project's `slug`
- `POST /api/projects` — owner only. Body: `{ title, description, repoUrl?, demoUrl? }`. Slug is auto-generated from the title (collision-safe)
- `PUT /api/projects/:id` — owner only, numeric id. Partial update of `title`/`description`/`repoUrl`/`demoUrl` (slug never changes)
- `DELETE /api/projects/:id` — owner only, numeric id

## Image upload (R2)

- `POST /api/projects/:id/image` — owner only, numeric id. `multipart/form-data` with a single file field named `image`. Accepts jpg/png/webp, max 5MB. Replaces the previous image (old R2 object is deleted) and updates `image_key`.
- `GET /api/images/:key` — streams the image back from R2 through the Worker (used as `imageUrl` in project responses), with a 1-year immutable cache header.

By default images are served through the Worker above, which works with zero extra setup (including local dev via the R2 binding). For higher-traffic sites this costs a Worker request per image view — a cheaper alternative is to make the R2 bucket public via a custom domain and read `image_key` directly from that domain instead of `/api/images/:key`:

1. In the Cloudflare dashboard: **R2 → itzkazukilabs-project-images → Settings → Public access**, connect a custom domain (e.g. `images.kazuki-labs.cloud`).
2. Once connected, an object stored under key `foo.jpg` is reachable at `https://images.kazuki-labs.cloud/foo.jpg` directly from Cloudflare's CDN, bypassing the Worker entirely.
3. If you switch to this, update `toProjectSummary` in [`server/utils/projects.ts`](server/utils/projects.ts) to build `imageUrl` from that domain instead of `/api/images/:key`, and the `/api/images/:key` route can be removed.

## Review endpoints

- `POST /api/projects/:id/reviews` — any logged-in user (not owner-only). Body: `{ rating: 1-5, comment }`. One review per (project, user) — submitting again updates the existing review instead of creating a new one.
- `DELETE /api/reviews/:id` — the review's own author, or the project owner (for moderation)

## Dev / build / deploy

```bash
pnpm dev      # nuxt dev server (http://localhost:3000)
pnpm build    # build for the cloudflare_module nitro preset (.output/)
pnpm preview  # run the built worker locally via `wrangler dev`
pnpm deploy   # build + `wrangler deploy`
```
