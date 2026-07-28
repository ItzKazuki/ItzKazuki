<script setup lang="ts">
import type { ProjectDetail, ProjectSummary } from '#shared/types'

const route = useRoute()
const slug = route.params.slug as string

const { data, pending, error: fetchError, refresh } = await useFetch<{ project: ProjectDetail }>(
  `/api/projects/${slug}`
)
const { data: authData } = useAuthUser()

const project = computed(() => data.value?.project ?? null)
const currentUser = computed(() => authData.value?.user ?? null)

const submitting = ref(false)
const submitError = ref('')
const deleting = ref(false)

async function updateProject(values: { title: string; description: string; repoUrl: string | null; demoUrl: string | null }) {
  if (!project.value) return
  submitError.value = ''
  submitting.value = true
  try {
    const { project: updated } = await $fetch<{ project: ProjectSummary }>(`/api/projects/${project.value.id}`, {
      method: 'PUT',
      body: values
    })
    await navigateTo(`/projects/${updated.slug}`)
  } catch {
    submitError.value = 'Gagal menyimpan perubahan. Coba lagi.'
  } finally {
    submitting.value = false
  }
}

async function deleteProject() {
  if (!project.value) return
  if (!confirm(`Hapus project "${project.value.title}"? Aksi ini tidak bisa dibatalkan.`)) return

  deleting.value = true
  try {
    await $fetch(`/api/projects/${project.value.id}`, { method: 'DELETE' })
    await navigateTo('/')
  } finally {
    deleting.value = false
  }
}

useHead(() => ({
  title: project.value ? `Edit ${project.value.title} — ItzKazuki Labs` : 'Edit Project — ItzKazuki Labs'
}))
</script>

<template>
  <div>
    <AppHeader />

    <main class="max-w-[600px] mx-auto px-6 pt-8 pb-16">
      <NuxtLink :to="project ? `/projects/${project.slug}` : '/'" class="inline-flex items-center gap-1 mb-6 text-sm font-heading text-foreground/70 hover:text-main">
        <Icon name="mdi:arrow-left" /> Kembali
      </NuxtLink>

      <p v-if="pending" class="rounded-base border-2 border-border bg-secondary-background shadow-shadow px-4 py-3 font-heading">Memuat project...</p>
      <p v-else-if="fetchError" class="rounded-base border-2 border-border bg-danger text-main-foreground shadow-shadow px-4 py-3 font-heading">Project tidak ditemukan.</p>

      <template v-else-if="project">
        <h1 class="mt-0 mb-6 text-2xl font-heading">Edit Project</h1>

        <p v-if="!currentUser?.isOwner" class="rounded-base border-2 border-border bg-danger text-main-foreground shadow-shadow px-4 py-3 font-heading">
          Cuma owner yang bisa mengubah project.
        </p>

        <template v-else>
          <div class="mb-6 p-4 rounded-base border-2 border-border bg-secondary-background shadow-shadow">
            <img v-if="project.imageUrl" :src="project.imageUrl" :alt="project.title" class="w-full aspect-video object-cover rounded-base border-2 border-border mb-4" />
            <ImageUploader :project-id="project.id" @uploaded="refresh" />
          </div>

          <ProjectForm
            submit-label="Simpan perubahan"
            :initial-title="project.title"
            :initial-description="project.description"
            :initial-repo-url="project.repoUrl"
            :initial-demo-url="project.demoUrl"
            :submitting="submitting"
            :error="submitError"
            @submit="updateProject"
          />

          <button
            class="btn-neo bg-danger text-main-foreground px-4 py-2 mt-4"
            :disabled="deleting"
            @click="deleteProject"
          >
            <Icon name="mdi:trash-can-outline" /> {{ deleting ? 'Menghapus...' : 'Hapus project' }}
          </button>
        </template>
      </template>
    </main>
  </div>
</template>
