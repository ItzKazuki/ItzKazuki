# Hi 👋, I'm Chaeza Ibnu Akbar

### Fullstack Developer & Tech Enthusiast

- 🔭 **Currently working on:** An Identity Provider (IdP) service, a recruitment platform (**Karirix**), and deepening my knowledge in PHP, JavaScript, and TypeScript.
- 🌱 **Currently learning:** Advanced TypeScript architecture and Microservices design patterns.
- 🤝 **Open to collaboration on:** System design, fullstack projects, and UI/UX design systems.
- 📫 **How to reach me:** [chaezaibnuakbar@gmail.com](mailto:chaezaibnuakbar@gmail.com)
- ⚡ **Fun fact:** I don't watch anime, but I appreciate Japanese culture and aesthetics.
- 👨‍💻 **Portfolio:** [kazuki-labs.cloud](https://kazuki-labs.cloud)
- 📝 **Blog:** [blog.kazuki-labs.cloud](https://blog.kazuki-labs.cloud)

---

### 🌐 Connect with Me

<p align="left">
  <a href="https://github.com/ItzKazuki" target="_blank">
    <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/github.svg" alt="GitHub" height="30" width="40" />
  </a>
  <a href="https://linkedin.com/in/chaeza-ibnu-akbar" target="_blank">
    <img src="https://raw.githubusercontent.com/rahuldkjain/github-profile-readme-generator/master/src/images/icons/Social/linked-in-alt.svg" alt="LinkedIn" height="30" width="40" />
  </a>
</p>

---

### 🛠️ Tech Stack

<p align="left">
  <a href="https://skillicons.dev">
    <img src="https://skillicons.dev/icons?i=js,ts,php,laravel,vue,react,nodejs,express,html,css,cpp,py,go,dart,flutter,mysql,postgres,mongodb,aws,gcp,linux,git,androidstudio,arduino" alt="My Tech Stack" />
  </a>
</p>

---

### 📊 GitHub Stats

<p align="center">
  <img height="165" src="https://github-stats-extended.vercel.app/api?username=ItzKazuki&show_icons=true&theme=radial&hide_border=true" alt="GitHub Stats" />
  <img height="165" src="https://github-stats-extended.vercel.app/api/top-langs?username=ItzKazuki&layout=compact&hide_border=true" alt="Top Languages" />
</p>

---

## 🚀 Project backend — setup

Backend for the website-review project: Nuxt 4 server routes (Nitro) deployed to Cloudflare Workers, using D1, R2 and KV.

### Install

```bash
pnpm install
```

### 1. Create the Cloudflare resources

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

### 2. Apply the D1 migrations

```bash
pnpm db:migrate:local   # local dev (sqlite file under .wrangler/)
pnpm db:migrate:remote  # applies against the real D1 database
```

Migration files live in [`server/database/migrations`](server/database/migrations).

### 3. Configure secrets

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

### 4. Register the OAuth apps

**GitHub** — [github.com/settings/developers](https://github.com/settings/developers) → New OAuth App:
- Homepage URL: your deployed URL (or `http://localhost:3000` for local dev)
- Authorization callback URL: `<your-url>/api/auth/github/callback`
- Copy the Client ID / generate a Client Secret into `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`

**GitLab** — [gitlab.com/-/user_settings/applications](https://gitlab.com/-/user_settings/applications) → New application:
- Redirect URI: `<your-url>/api/auth/gitlab/callback`
- Scopes: `read_user`
- Copy the Application ID / Secret into `GITLAB_CLIENT_ID` / `GITLAB_CLIENT_SECRET`

### Auth endpoints

- `GET /api/auth/github` / `GET /api/auth/gitlab` — redirects to the provider's authorize page
- `GET /api/auth/github/callback` / `GET /api/auth/gitlab/callback` — exchanges the code, upserts the user, creates a session, redirects to `/`
- `GET /api/auth/me` — `{ user: null }` or the current session's user (includes `isOwner`)
- `POST /api/auth/logout` — clears the session

The session id is stored in an httpOnly cookie and looked up in the `SESSIONS` KV namespace; `GITHUB_OWNER_ID`/`GITLAB_OWNER_ID` (set in `wrangler.toml`) decide who is treated as the project owner.

### Dev / build / deploy

```bash
pnpm dev      # nuxt dev server (http://localhost:3000)
pnpm build    # build for the cloudflare_module nitro preset (.output/)
pnpm preview  # run the built worker locally via `wrangler dev`
pnpm deploy   # build + `wrangler deploy`
```
