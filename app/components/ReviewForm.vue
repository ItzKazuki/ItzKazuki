<script setup lang="ts">
import type { ReviewSummary } from '#shared/types'

const props = defineProps<{
  projectId: number
  existingReview: ReviewSummary | null
}>()

const emit = defineEmits<{ submitted: [] }>()

const rating = ref(props.existingReview?.rating ?? 5)
const comment = ref(props.existingReview?.comment ?? '')
const submitting = ref(false)
const error = ref('')

watch(
  () => props.existingReview,
  (review) => {
    rating.value = review?.rating ?? 5
    comment.value = review?.comment ?? ''
  }
)

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await $fetch(`/api/projects/${props.projectId}/reviews`, {
      method: 'POST',
      body: { rating: rating.value, comment: comment.value }
    })
    emit('submitted')
  } catch {
    error.value = 'Gagal mengirim review. Coba lagi.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-3 p-4 border-2 border-border rounded-lg bg-surface shadow-brutal" @submit.prevent="submit">
    <h4 class="m-0 text-sm font-black uppercase tracking-wide">{{ existingReview ? 'Ubah review kamu' : 'Tulis review' }}</h4>

    <div class="flex gap-1" role="radiogroup" aria-label="Rating">
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        class="bg-transparent border-none cursor-pointer text-3xl leading-none p-0"
        :class="n <= rating ? 'text-star' : 'text-black/25'"
        :aria-pressed="n === rating"
        @click="rating = n"
      >
        <Icon :name="n <= rating ? 'mdi:star' : 'mdi:star-outline'" />
      </button>
    </div>

    <textarea
      v-model="comment"
      placeholder="Bagikan pendapatmu tentang project ini..."
      rows="3"
      required
      class="bg-cream text-text border-2 border-border rounded-md p-2 text-sm resize-y placeholder:text-text-muted focus:outline-none focus:shadow-brutal-sm"
    />

    <p v-if="error" class="text-danger text-sm font-bold m-0">{{ error }}</p>

    <button
      type="submit"
      class="btn-brutal self-start bg-accent text-white px-4 py-2"
      :disabled="submitting"
    >
      {{ submitting ? 'Mengirim...' : existingReview ? 'Update review' : 'Kirim review' }}
    </button>
  </form>
</template>
