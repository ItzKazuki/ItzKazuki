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
  <span class="rating">
    <span class="stars" aria-hidden="true">
      <Icon
        v-for="n in 5"
        :key="n"
        :name="n <= filledStars ? 'mdi:star' : 'mdi:star-outline'"
        class="star"
        :class="{ filled: n <= filledStars }"
      />
    </span>
    <span v-if="!hideLabel" class="label">
      {{ reviewCount > 0 ? `${rating.toFixed(1)} (${reviewCount})` : 'Belum ada review' }}
    </span>
  </span>
</template>

<style scoped>
.rating {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.stars {
  display: inline-flex;
}

.star {
  color: var(--color-border);
  font-size: 1rem;
}

.star.filled {
  color: var(--color-star);
}
</style>
