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
  <form class="flex flex-col gap-3 p-4 rounded-base border-2 border-border bg-secondary-background shadow-shadow font-base" @submit.prevent="submit">
    <h4 class="m-0 text-sm font-heading">{{ existingReview ? 'Ubah review kamu' : 'Tulis review' }}</h4>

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
      class="rounded-base border-2 border-border bg-secondary-background px-3 py-2 text-sm font-base text-foreground placeholder:text-foreground/50 resize-y focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
    />

    <p v-if="error" class="text-danger text-sm font-heading m-0">{{ error }}</p>

    <button
      type="submit"
      class="btn-neo self-start bg-main text-main-foreground px-4 py-2"
      :disabled="submitting"
    >
      {{ submitting ? 'Mengirim...' : existingReview ? 'Update review' : 'Kirim review' }}
    </button>
  </form>
</template>
