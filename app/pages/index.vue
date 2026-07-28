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

    <main class="page">
      <section class="hero">
        <h1>Project & review</h1>
        <p>Kumpulan project yang saya buat, dinilai dan dikomentari oleh siapa saja yang login.</p>
      </section>

      <p v-if="pending" class="state">Memuat project...</p>
      <p v-else-if="error" class="state error">Gagal memuat daftar project.</p>
      <p v-else-if="!data?.projects.length" class="state">Belum ada project.</p>

      <div v-else class="grid">
        <ProjectCard v-for="project in data.projects" :key="project.id" :project="project" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.hero {
  margin-bottom: 2rem;
}

.hero h1 {
  margin: 0 0 0.5rem;
  font-size: 1.75rem;
}

.hero p {
  margin: 0;
  color: var(--color-text-muted);
}

.state {
  color: var(--color-text-muted);
}

.state.error {
  color: #f85149;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}
</style>
