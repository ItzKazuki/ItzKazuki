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
  <li class="border-b border-border last:border-b-0 py-4">
    <div class="flex items-center gap-2">
      <img v-if="review.avatarUrl" :src="review.avatarUrl" :alt="review.username" class="w-6 h-6 rounded-full" />
      <span class="font-semibold text-sm">{{ review.username }}</span>
      <RatingStars :rating="review.rating" :review-count="1" hide-label />
      <button
        v-if="canDelete"
        class="inline-flex items-center gap-1 ml-auto bg-transparent border-none text-text-muted cursor-pointer text-xs hover:text-danger disabled:opacity-60"
        :disabled="deleting"
        @click="handleDelete"
      >
        <Icon name="mdi:trash-can-outline" /> Hapus
      </button>
    </div>
    <p class="mt-2 mb-0 text-text text-sm whitespace-pre-wrap">{{ review.comment }}</p>
  </li>
</template>
