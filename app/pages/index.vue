<script setup lang="ts">
import type { ProjectSummary } from '#shared/types'

const { data, pending, error } = await useFetch<{ projects: ProjectSummary[] }>('/api/projects')

useHead({
  title: 'ItzKazukiLabs Projects'
})
</script>

<template>
  <div>
    <AppHeader />

    <main class="max-w-[1100px] mx-auto px-6 pt-8 pb-16">
      <section class="mb-8">
        <h1 class="m-0 mb-2 text-[1.75rem]">Project & review</h1>
        <p class="m-0 text-text-muted">Kumpulan project yang saya buat, dinilai dan dikomentari oleh siapa saja yang login.</p>
      </section>

      <p v-if="pending" class="text-text-muted">Memuat project...</p>
      <p v-else-if="error" class="text-danger">Gagal memuat daftar project.</p>
      <p v-else-if="!data?.projects.length" class="text-text-muted">Belum ada project.</p>

      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
        <ProjectCard v-for="project in data.projects" :key="project.id" :project="project" />
      </div>
    </main>
  </div>
</template>
