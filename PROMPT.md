# Prompt untuk Claude Code — Backend Website Review Project

Salin seluruh isi di bawah ini dan tempel sebagai prompt awal ke Claude Code.

---

Saya ingin membangun **backend** untuk website review project menggunakan Nuxt 4 (server routes / Nitro) yang dideploy di Cloudflare. Tolong bantu saya membangun ini secara bertahap, dimulai dari setup project dan schema database, lalu auth, lalu API.

## Tech stack

- Framework: Nuxt 4 (gunakan server routes / Nitro sebagai backend, jangan buat backend terpisah)
- Deploy target: Cloudflare Pages / Workers, nitro preset `cloudflare_module`
- Database: Cloudflare D1 (SQLite)
- File storage: Cloudflare R2 (untuk upload gambar project)
- Session: Cloudflare KV
- Auth: OAuth login via GitHub dan GitLab (dua provider, user pilih salah satu)
- Package manager: pnpm

## Model bisnis / aturan otorisasi

- Ada satu "owner" (saya sendiri). Owner ditentukan dari `GITHUB_OWNER_ID` / `GITLAB_OWNER_ID` di environment variable (cocokkan dengan ID akun OAuth yang login, bukan username, karena username bisa berubah).
- **Owner** bisa: create, update, delete project (judul, deskripsi, gambar, link, tags, dll).
- **User lain yang login** (via GitHub/GitLab) bisa: menambahkan review — rating (angka 1–5) dan komentar — pada sebuah project. Satu user hanya boleh punya satu review aktif per project (kalau review ulang, update yang lama, bukan bikin baris baru).
- User yang belum login hanya bisa melihat (read-only): daftar project, detail, review, rating rata-rata.
- Tidak ada role admin lain selain owner tunggal ini.

## Struktur data (D1)

Tolong buatkan migration SQL untuk tabel berikut (boleh disesuaikan/dioptimalkan):

- `users`: id, provider (github/gitlab), provider_user_id, username, avatar_url, created_at
- `projects`: id, title, slug, description (long text/markdown), image_key (nullable, referensi ke R2), repo_url (nullable), demo_url (nullable), created_at, updated_at
- `reviews`: id, project_id (FK), user_id (FK), rating (integer 1-5), comment (text), created_at, updated_at, unique constraint (project_id, user_id)

Tambahkan index yang masuk akal (mis. project_id di reviews).

## Yang saya butuhkan, urutan pengerjaan

1. **Setup project Nuxt 4** dengan konfigurasi Cloudflare (nitro preset, `wrangler.toml` dengan binding D1, R2, KV). Jelaskan juga cara saya generate D1 database dan apply migration lewat wrangler CLI.
2. **Auth OAuth (GitHub & GitLab)**:
   - Endpoint untuk redirect ke authorize URL masing-masing provider
   - Callback endpoint yang tukar `code` → access token → ambil profil user → simpan/upsert ke tabel `users` → buat session (simpan session id di KV, session id di cookie httpOnly)
   - Middleware/util `getCurrentUser(event)` untuk dipakai di endpoint lain
   - Util `isOwner(user)` yang cek terhadap env var owner id
   - Endpoint logout yang hapus session
3. **API project (CRUD)**:
   - `GET /api/projects` — list semua project (public)
   - `GET /api/projects/:slug` — detail project + review + rata-rata rating (public)
   - `POST /api/projects` — hanya owner
   - `PUT /api/projects/:id` — hanya owner
   - `DELETE /api/projects/:id` — hanya owner
4. **Upload gambar ke R2**:
   - `POST /api/projects/:id/image` — hanya owner, terima multipart/form-data, validasi tipe file (jpg/png/webp) dan ukuran maksimal (mis. 5MB), simpan ke R2 dengan key unik, simpan key-nya ke kolom `image_key`
   - Endpoint untuk serve/redirect ke gambar dari R2 (atau jelaskan cara pakai public bucket R2 dengan custom domain sebagai alternatif yang lebih murah)
5. **API review**:
   - `POST /api/projects/:id/reviews` — user manapun yang sudah login (bukan owner-only), body: rating + comment. Kalau user sudah pernah review project ini, update review lama.
   - `DELETE /api/reviews/:id` — hanya pemilik review itu sendiri (atau owner project, untuk moderasi)
6. Setelah semua di atas jalan dan saya sudah test lewat curl/Thunder Client, kita lanjut ke frontend (halaman list, detail, form review, tombol login) — **tapi jangan mulai frontend dulu sebelum saya konfirmasi backend sudah oke.**

## Preferensi teknis lain

- Gunakan TypeScript di semua server routes.
- Validasi input pakai `zod`.
- Response error konsisten (format JSON: `{ statusCode, message }`).
- Jangan hardcode secret apapun — semua lewat environment variable / `wrangler secret`.
- Tulis instruksi singkat di README tentang cara setup OAuth App di GitHub dan GitLab (redirect URL, client id/secret) dan cara isi `wrangler.toml` / `.dev.vars`.

Mulai dari langkah 1 dulu, jelaskan juga command yang perlu saya jalankan.

---
