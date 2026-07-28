<script setup lang="ts">
import type { ProjectSummary } from '#shared/types'

defineProps<{
  project: ProjectSummary
}>()
</script>

<template>
  <article class="border-2 border-border rounded-lg bg-surface shadow-brutal overflow-hidden flex flex-col transition-all hover:-translate-y-1 hover:shadow-brutal-lg">
    <img v-if="project.imageUrl" :src="project.imageUrl" :alt="project.title" class="aspect-video w-full object-cover border-b-2 border-border" />
    <div
      v-else
      class="aspect-video flex items-center justify-center text-4xl font-black text-text border-b-2 border-border bg-gradient-to-br from-star to-accent"
      aria-hidden="true"
    >
      {{ project.title.slice(0, 1).toUpperCase() }}
    </div>
    <div class="p-4 flex flex-col gap-2">
      <h3 class="m-0 text-lg font-black">
        <NuxtLink :to="`/projects/${project.slug}`" class="text-text hover:text-accent hover:no-underline">{{ project.title }}</NuxtLink>
      </h3>
      <p class="m-0 text-text-muted text-sm line-clamp-3">{{ project.description }}</p>
      <RatingStars :rating="project.avgRating" :review-count="project.reviewCount" />
      <div class="flex gap-4 text-sm font-bold">
        <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-accent">
          <Icon name="mdi:open-in-new" /> Demo
        </a>
        <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-accent">
          <Icon name="mdi:github" /> Repo
        </a>
      </div>
    </div>
  </article>
</template>
