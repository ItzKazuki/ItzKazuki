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
        <h1 class="m-0 mb-3 text-4xl sm:text-5xl font-black uppercase tracking-tight">
          Project <span class="text-accent">&</span> review
        </h1>
        <p class="m-0 text-text-muted font-medium max-w-xl">Kumpulan project yang saya buat, dinilai dan dikomentari oleh siapa saja yang login.</p>
      </section>

      <p v-if="pending" class="inline-block border-2 border-border rounded-lg bg-surface shadow-brutal-sm px-4 py-3 font-bold">Memuat project...</p>
      <p v-else-if="error" class="inline-block border-2 border-border rounded-lg bg-danger text-white shadow-brutal-sm px-4 py-3 font-bold">Gagal memuat daftar project.</p>
      <p v-else-if="!data?.projects.length" class="inline-block border-2 border-border rounded-lg bg-surface shadow-brutal-sm px-4 py-3 font-bold">Belum ada project.</p>

      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        <ProjectCard v-for="project in data.projects" :key="project.id" :project="project" />
      </div>
    </main>
  </div>
</template>
