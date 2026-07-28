<script setup lang="ts">
import type { ProjectSummary } from '#shared/types'

defineProps<{
  project: ProjectSummary
}>()
</script>

<template>
  <article class="border border-border rounded-xl bg-surface overflow-hidden flex flex-col">
    <img v-if="project.imageUrl" :src="project.imageUrl" :alt="project.title" class="aspect-video w-full object-cover" />
    <div
      v-else
      class="aspect-video flex items-center justify-center text-3xl font-bold text-text-muted bg-gradient-to-br from-border to-surface"
      aria-hidden="true"
    >
      {{ project.title.slice(0, 1).toUpperCase() }}
    </div>
    <div class="p-4 flex flex-col gap-2">
      <h3 class="m-0 text-[1.05rem]">
        <NuxtLink :to="`/projects/${project.slug}`" class="text-text hover:text-accent hover:no-underline">{{ project.title }}</NuxtLink>
      </h3>
      <p class="m-0 text-text-muted text-sm line-clamp-3">{{ project.description }}</p>
      <RatingStars :rating="project.avgRating" :review-count="project.reviewCount" />
      <div class="flex gap-3 text-[0.85rem]">
        <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <Icon name="mdi:open-in-new" /> Demo
        </a>
        <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener" class="inline-flex items-center gap-1">
          <Icon name="mdi:github" /> Repo
        </a>
      </div>
    </div>
  </article>
</template>
