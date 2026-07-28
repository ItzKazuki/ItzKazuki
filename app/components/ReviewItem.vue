<script setup lang="ts">
import type { ReviewSummary } from '#shared/types'

const props = defineProps<{
  review: ReviewSummary
  canDelete: boolean
}>()

const emit = defineEmits<{ deleted: [] }>()

const deleting = ref(false)

async function handleDelete() {
  if (!confirm('Hapus review ini?')) return
  deleting.value = true
  try {
    await $fetch(`/api/reviews/${props.review.id}`, { method: 'DELETE' })
    emit('deleted')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <li class="review">
    <div class="header">
      <img v-if="review.avatarUrl" :src="review.avatarUrl" :alt="review.username" class="avatar" />
      <span class="username">{{ review.username }}</span>
      <RatingStars :rating="review.rating" :review-count="1" hide-label />
      <button v-if="canDelete" class="delete" :disabled="deleting" @click="handleDelete">
        <Icon name="mdi:trash-can-outline" /> Hapus
      </button>
    </div>
    <p class="comment">{{ review.comment }}</p>
  </li>
</template>

<style scoped>
.review {
  border-bottom: 1px solid var(--color-border);
  padding: 1rem 0;
}

.review:last-child {
  border-bottom: none;
}

.header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.username {
  font-weight: 600;
  font-size: 0.9rem;
}

.delete {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: auto;
  background: none;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: 0.8rem;
}

.delete:hover {
  color: #f85149;
}

.comment {
  margin: 0.5rem 0 0;
  color: var(--color-text);
  font-size: 0.9rem;
  white-space: pre-wrap;
}
</style>
