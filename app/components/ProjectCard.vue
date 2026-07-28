<script setup lang="ts">
import type { ProjectSummary } from '#shared/types'

defineProps<{
  project: ProjectSummary
}>()
</script>

<template>
  <article class="card">
    <img v-if="project.imageUrl" :src="project.imageUrl" :alt="project.title" class="thumb" />
    <div v-else class="thumb placeholder" aria-hidden="true">
      {{ project.title.slice(0, 1).toUpperCase() }}
    </div>
    <div class="body">
      <h3 class="title"><NuxtLink :to="`/projects/${project.slug}`">{{ project.title }}</NuxtLink></h3>
      <p class="description">{{ project.description }}</p>
      <RatingStars :rating="project.avgRating" :review-count="project.reviewCount" />
      <div class="links">
        <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener">
          <Icon name="mdi:open-in-new" /> Demo
        </a>
        <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener">
          <Icon name="mdi:github" /> Repo
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.thumb {
  aspect-ratio: 16 / 9;
  width: 100%;
  object-fit: cover;
}

.thumb.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-text-muted);
  background: linear-gradient(135deg, var(--color-border), var(--color-surface));
}

.body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.title {
  margin: 0;
  font-size: 1.05rem;
}

.title a {
  color: var(--color-text);
}

.title a:hover {
  color: var(--color-accent);
}

.description {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.links {
  display: flex;
  gap: 0.75rem;
  font-size: 0.85rem;
}

.links a {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}
</style>
