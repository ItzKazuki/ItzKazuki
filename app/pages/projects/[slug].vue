<script setup lang="ts">
import type { ProjectDetail } from '#shared/types'

const route = useRoute()
const slug = route.params.slug as string

const { data, pending, error, refresh } = await useFetch<{ project: ProjectDetail }>(
  `/api/projects/${slug}`
)
const { data: authData } = useAuthUser()

const project = computed(() => data.value?.project ?? null)
const currentUser = computed(() => authData.value?.user ?? null)

const myReview = computed(
  () => project.value?.reviews.find((r) => r.userId === currentUser.value?.id) ?? null
)

function canDeleteReview(review: { userId: number }) {
  if (!currentUser.value) return false
  return review.userId === currentUser.value.id || currentUser.value.isOwner
}

useHead(() => ({
  title: project.value ? `${project.value.title} — ItzKazukiLabs Projects` : 'ItzKazukiLabs Projects'
}))
</script>

<template>
  <div>
    <AppHeader />

    <main class="page">
      <NuxtLink to="/" class="back"><Icon name="mdi:arrow-left" /> Kembali</NuxtLink>

      <p v-if="pending" class="state">Memuat project...</p>
      <p v-else-if="error" class="state error">Project tidak ditemukan.</p>

      <template v-else-if="project">
        <img v-if="project.imageUrl" :src="project.imageUrl" :alt="project.title" class="cover" />

        <h1>{{ project.title }}</h1>
        <RatingStars :rating="project.avgRating" :review-count="project.reviewCount" />
        <p class="description">{{ project.description }}</p>

        <div class="links">
          <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener" class="btn">
            <Icon name="mdi:open-in-new" /> Demo
          </a>
          <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener" class="btn">
            <Icon name="mdi:github" /> Repo
          </a>
        </div>

        <section class="reviews">
          <h2>Review ({{ project.reviewCount }})</h2>

          <ReviewForm
            v-if="currentUser"
            :project-id="project.id"
            :existing-review="myReview"
            @submitted="refresh"
          />
          <p v-else class="login-hint">
            <a href="/api/auth/github"><Icon name="mdi:github" /> Login GitHub</a> atau
            <a href="/api/auth/gitlab"><Icon name="mdi:gitlab" /> Login GitLab</a> untuk menulis review.
          </p>

          <p v-if="!project.reviews.length" class="state">Belum ada review.</p>
          <ul v-else class="review-list">
            <ReviewItem
              v-for="review in project.reviews"
              :key="review.id"
              :review="review"
              :can-delete="canDeleteReview(review)"
              @deleted="refresh"
            />
          </ul>
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

.state {
  color: var(--color-text-muted);
}

.state.error {
  color: #f85149;
}

.cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--radius);
  margin-bottom: 1.5rem;
}

h1 {
  margin: 0 0 0.5rem;
}

.description {
  color: var(--color-text-muted);
  white-space: pre-wrap;
  margin: 1rem 0;
}

.links {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
}

.btn:hover {
  border-color: var(--color-accent);
  text-decoration: none;
}

.reviews {
  border-top: 1px solid var(--color-border);
  padding-top: 1.5rem;
}

.reviews h2 {
  font-size: 1.1rem;
  margin: 0 0 1rem;
}

.login-hint {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.login-hint a {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.review-list {
  list-style: none;
  margin: 1.5rem 0 0;
  padding: 0;
}
</style>
