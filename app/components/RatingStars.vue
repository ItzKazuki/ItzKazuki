<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    rating: number
    reviewCount: number
    hideLabel?: boolean
  }>(),
  { hideLabel: false }
)

const filledStars = computed(() => Math.round(props.rating))
</script>

<template>
  <span class="inline-flex items-center gap-1.5 text-sm font-base text-foreground/70">
    <span class="inline-flex" aria-hidden="true">
      <Icon
        v-for="n in 5"
        :key="n"
        :name="n <= filledStars ? 'mdi:star' : 'mdi:star-outline'"
        class="text-base"
        :class="n <= filledStars ? 'text-star' : 'text-black/25'"
      />
    </span>
    <span v-if="!hideLabel">
      {{ reviewCount > 0 ? `${rating.toFixed(1)} (${reviewCount})` : 'Belum ada review' }}
    </span>
  </span>
</template>
