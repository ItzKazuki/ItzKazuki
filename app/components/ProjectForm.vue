<script setup lang="ts">
const props = defineProps<{
  initialTitle?: string
  initialDescription?: string
  initialRepoUrl?: string | null
  initialDemoUrl?: string | null
  submitLabel: string
  submitting?: boolean
  error?: string
}>()

const emit = defineEmits<{
  submit: [{ title: string; description: string; repoUrl: string | null; demoUrl: string | null }]
}>()

const title = ref(props.initialTitle ?? '')
const description = ref(props.initialDescription ?? '')
const repoUrl = ref(props.initialRepoUrl ?? '')
const demoUrl = ref(props.initialDemoUrl ?? '')

function handleSubmit() {
  emit('submit', {
    title: title.value,
    description: description.value,
    repoUrl: repoUrl.value.trim() || null,
    demoUrl: demoUrl.value.trim() || null
  })
}

const fieldClass =
  'rounded-base border-2 border-border bg-secondary-background px-3 py-2 text-sm font-base text-foreground placeholder:text-foreground/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2'
</script>

<template>
  <form class="flex flex-col gap-4 p-4 rounded-base border-2 border-border bg-secondary-background shadow-shadow font-base" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1 text-sm font-heading">
      Judul
      <input v-model="title" type="text" required maxlength="200" :class="fieldClass" />
    </label>

    <label class="flex flex-col gap-1 text-sm font-heading">
      Deskripsi
      <textarea v-model="description" rows="5" required class="resize-y" :class="fieldClass" />
    </label>

    <label class="flex flex-col gap-1 text-sm font-heading">
      Repo URL
      <input v-model="repoUrl" type="url" placeholder="https://github.com/..." :class="fieldClass" />
    </label>

    <label class="flex flex-col gap-1 text-sm font-heading">
      Demo URL
      <input v-model="demoUrl" type="url" placeholder="https://..." :class="fieldClass" />
    </label>

    <p v-if="error" class="text-danger text-sm font-heading m-0">{{ error }}</p>

    <button type="submit" class="btn-neo self-start bg-main text-main-foreground px-4 py-2" :disabled="submitting">
      {{ submitting ? 'Menyimpan...' : submitLabel }}
    </button>
  </form>
</template>
