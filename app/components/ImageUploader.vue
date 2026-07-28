<script setup lang="ts">
const props = defineProps<{
  projectId: number
}>()

const emit = defineEmits<{ uploaded: [] }>()

const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const error = ref('')

async function handleFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  error.value = ''
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('image', file)
    await $fetch(`/api/projects/${props.projectId}/image`, {
      method: 'POST',
      body: formData
    })
    emit('uploaded')
  } catch {
    error.value = 'Gagal upload gambar. Pastikan jpg/png/webp dan maksimal 5MB.'
  } finally {
    uploading.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <label class="text-sm font-heading">Gambar project</label>
    <input
      ref="fileInput"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      :disabled="uploading"
      class="text-sm font-base file:inline-flex file:items-center file:gap-2 file:rounded-base file:border-2 file:border-border file:bg-secondary-background file:text-foreground file:font-base file:shadow-shadow file:px-3 file:py-1.5 file:mr-3 file:cursor-pointer file:transition-all file:hover:translate-x-boxShadowX file:hover:translate-y-boxShadowY file:hover:shadow-none"
      @change="handleFileChange"
    />
    <p v-if="uploading" class="text-sm text-foreground/70">Mengupload...</p>
    <p v-if="error" class="text-danger text-sm font-heading m-0">{{ error }}</p>
  </div>
</template>
