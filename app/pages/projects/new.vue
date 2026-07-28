<script setup lang="ts">
import type { ProjectSummary } from '#shared/types'

const { data: authData } = useAuthUser()
const currentUser = computed(() => authData.value?.user ?? null)

const submitting = ref(false)
const error = ref('')

async function createProject(values: { title: string; description: string; repoUrl: string | null; demoUrl: string | null }) {
  error.value = ''
  submitting.value = true
  try {
    const { project } = await $fetch<{ project: ProjectSummary }>('/api/projects', {
      method: 'POST',
      body: values
    })
    await navigateTo(`/projects/${project.slug}`)
  } catch {
    error.value = 'Gagal membuat project. Coba lagi.'
  } finally {
    submitting.value = false
  }
}

useHead({ title: 'Tambah Project — ItzKazuki Labs' })
</script>

<template>
  <div>
    <AppHeader />

    <main class="max-w-[600px] mx-auto px-6 pt-8 pb-16">
      <NuxtLink to="/" class="inline-flex items-center gap-1 mb-6 text-sm font-heading text-foreground/70 hover:text-main">
        <Icon name="mdi:arrow-left" /> Kembali
      </NuxtLink>

      <h1 class="mt-0 mb-6 text-2xl font-heading">Tambah Project</h1>

      <p v-if="!currentUser?.isOwner" class="rounded-base border-2 border-border bg-danger text-main-foreground shadow-shadow px-4 py-3 font-heading">
        Cuma owner yang bisa nambah project.
      </p>
      <ProjectForm v-else submit-label="Buat project" :submitting="submitting" :error="error" @submit="createProject" />
    </main>
  </div>
</template>
