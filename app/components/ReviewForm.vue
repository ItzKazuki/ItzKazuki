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
  <form class="review-form" @submit.prevent="submit">
    <h4>{{ existingReview ? 'Ubah review kamu' : 'Tulis review' }}</h4>

    <div class="rating-input" role="radiogroup" aria-label="Rating">
      <button
        v-for="n in 5"
        :key="n"
        type="button"
        class="star-btn"
        :class="{ filled: n <= rating }"
        :aria-pressed="n === rating"
        @click="rating = n"
      >
        <Icon :name="n <= rating ? 'mdi:star' : 'mdi:star-outline'" />
      </button>
    </div>

    <textarea v-model="comment" placeholder="Bagikan pendapatmu tentang project ini..." rows="3" required />

    <p v-if="error" class="error">{{ error }}</p>

    <button type="submit" class="btn" :disabled="submitting">
      {{ submitting ? 'Mengirim...' : existingReview ? 'Update review' : 'Kirim review' }}
    </button>
  </form>
</template>

<style scoped>
.review-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
}

.review-form h4 {
  margin: 0;
  font-size: 0.95rem;
}

.rating-input {
  display: flex;
  gap: 0.25rem;
}

.star-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.5rem;
  color: var(--color-border);
  line-height: 1;
  padding: 0;
}

.star-btn.filled {
  color: var(--color-star);
}

textarea {
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 0.5rem;
  font-family: inherit;
  font-size: 0.9rem;
  resize: vertical;
}

.error {
  color: #f85149;
  font-size: 0.85rem;
  margin: 0;
}

.btn {
  align-self: flex-start;
  border: 1px solid var(--color-border);
  background: var(--color-accent);
  color: #041322;
  font-weight: 600;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
