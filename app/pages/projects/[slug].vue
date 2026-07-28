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

    <main class="max-w-[800px] mx-auto px-6 pt-8 pb-16">
      <NuxtLink to="/" class="inline-flex items-center gap-1 mb-6 text-sm font-bold text-text-muted hover:text-accent">
        <Icon name="mdi:arrow-left" /> Kembali
      </NuxtLink>

      <p v-if="pending" class="inline-block border-2 border-border rounded-lg bg-surface shadow-brutal-sm px-4 py-3 font-bold">Memuat project...</p>
      <p v-else-if="error" class="inline-block border-2 border-border rounded-lg bg-danger text-white shadow-brutal-sm px-4 py-3 font-bold">Project tidak ditemukan.</p>

      <template v-else-if="project">
        <img
          v-if="project.imageUrl"
          :src="project.imageUrl"
          :alt="project.title"
          class="w-full aspect-video object-cover rounded-lg border-2 border-border shadow-brutal mb-6"
        />

        <h1 class="mt-0 mb-2 text-3xl font-black">{{ project.title }}</h1>
        <RatingStars :rating="project.avgRating" :review-count="project.reviewCount" />
        <p class="text-text-muted whitespace-pre-wrap my-4">{{ project.description }}</p>

        <div class="flex gap-3 mb-8">
          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener"
            class="btn-brutal bg-surface text-text px-4 py-2 text-sm"
          >
            <Icon name="mdi:open-in-new" /> Demo
          </a>
          <a
            v-if="project.repoUrl"
            :href="project.repoUrl"
            target="_blank"
            rel="noopener"
            class="btn-brutal bg-surface text-text px-4 py-2 text-sm"
          >
            <Icon name="mdi:github" /> Repo
          </a>
        </div>

        <section class="border-t-4 border-border pt-6">
          <h2 class="text-xl font-black uppercase m-0 mb-4">Review ({{ project.reviewCount }})</h2>

          <ReviewForm
            v-if="currentUser"
            :project-id="project.id"
            :existing-review="myReview"
            @submitted="refresh"
          />
          <p v-else class="text-text-muted text-sm font-medium border-2 border-border rounded-lg bg-surface shadow-brutal-sm px-4 py-3">
            <a href="/api/auth/github" class="inline-flex items-center gap-1"><Icon name="mdi:github" /> Login GitHub</a> atau
            <a href="/api/auth/gitlab" class="inline-flex items-center gap-1"><Icon name="mdi:gitlab" /> Login GitLab</a> untuk menulis review.
          </p>

          <p v-if="!project.reviews.length" class="text-text-muted font-bold mt-6">Belum ada review.</p>
          <ul v-else class="list-none flex flex-col gap-3 mt-6 mb-0 p-0">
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
