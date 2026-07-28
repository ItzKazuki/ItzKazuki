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
  <li class="rounded-base border-2 border-border bg-secondary-background shadow-shadow p-4 font-base">
    <div class="flex items-center gap-2">
      <img v-if="review.avatarUrl" :src="review.avatarUrl" :alt="review.username" class="w-7 h-7 rounded-base border-2 border-border" />
      <span class="font-heading text-sm">{{ review.username }}</span>
      <RatingStars :rating="review.rating" :review-count="1" hide-label />
      <button
        v-if="canDelete"
        class="inline-flex items-center gap-1 ml-auto bg-transparent border-none text-foreground/60 cursor-pointer text-xs font-heading hover:text-danger disabled:opacity-50"
        :disabled="deleting"
        @click="handleDelete"
      >
        <Icon name="mdi:trash-can-outline" /> Hapus
      </button>
    </div>
    <p class="mt-2 mb-0 text-foreground text-sm whitespace-pre-wrap">{{ review.comment }}</p>
  </li>
</template>
