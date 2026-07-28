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
  <form class="flex flex-col gap-3 p-4 border border-border rounded-xl bg-surface" @submit.prevent="submit">
    <h4 class="m-0 text-[0.95rem]">{{ existingReview ? 'Ubah review kamu' : 'Tulis review' }}</h4>

    <div class="flex gap-1" role="radiogroup" aria-label="Rating">
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        class="bg-transparent border-none cursor-pointer text-2xl leading-none p-0"
        :class="n <= rating ? 'text-star' : 'text-border'"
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
      class="bg-bg text-text border border-border rounded-md p-2 text-sm resize-y"
    />

    <p v-if="error" class="text-danger text-sm m-0">{{ error }}</p>

    <button
      type="submit"
      class="self-start border border-border bg-accent text-[#041322] font-semibold px-4 py-2 rounded-md cursor-pointer disabled:opacity-60 disabled:cursor-default"
      :disabled="submitting"
    >
      {{ submitting ? 'Mengirim...' : existingReview ? 'Update review' : 'Kirim review' }}
    </button>
  </form>
</template>
