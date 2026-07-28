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

    <main class="max-w-[1100px] mx-auto px-6 pt-10 pb-16">
      <section class="mb-10">
        <h1 class="m-0 mb-3 text-4xl sm:text-5xl font-heading">
          Project <span class="text-main">&</span> review
        </h1>
        <p class="m-0 text-foreground/70 font-base max-w-xl">Kumpulan project yang saya buat, dinilai dan dikomentari oleh siapa saja yang login.</p>
      </section>

      <p v-if="pending" class="inline-block rounded-base border-2 border-border bg-secondary-background shadow-shadow px-4 py-3 font-heading">Memuat project...</p>
      <p v-else-if="error" class="inline-block rounded-base border-2 border-border bg-danger text-main-foreground shadow-shadow px-4 py-3 font-heading">Gagal memuat daftar project.</p>
      <p v-else-if="!data?.projects.length" class="inline-block rounded-base border-2 border-border bg-secondary-background shadow-shadow px-4 py-3 font-heading">Belum ada project.</p>

      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        <ProjectCard v-for="project in data.projects" :key="project.id" :project="project" />
      </div>
    </main>
  </div>
</template>
