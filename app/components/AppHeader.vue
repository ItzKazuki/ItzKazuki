<script setup lang="ts">
const { data, refresh } = useAuthUser()

const loggingOut = ref(false)
const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

async function logout() {
  loggingOut.value = true
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await refresh()
  } finally {
    loggingOut.value = false
    dropdownOpen.value = false
  }
}

function handleClickOutside(event: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    dropdownOpen.value = false
  }
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') dropdownOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEscape)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-secondary-background border-b-4 border-border">
    <NuxtLink to="/" class="font-heading text-xl text-foreground hover:text-main hover:no-underline">
      ItzKazuki
    </NuxtLink>

    <div class="flex items-center gap-3">
      <div v-if="data?.user" ref="dropdownRef" class="relative">
        <button
          class="btn-neo bg-secondary-background text-foreground px-3 py-1.5 text-sm"
          :aria-expanded="dropdownOpen"
          @click="dropdownOpen = !dropdownOpen"
        >
          <img
            v-if="data.user.avatarUrl"
            :src="data.user.avatarUrl"
            :alt="data.user.username"
            class="w-6 h-6 rounded-base border-2 border-border"
          />
          {{ data.user.username }}
          <span v-if="data.user.isOwner" class="inline-flex items-center rounded-base border-2 border-border px-1.5 py-0.5 text-[0.65rem] font-heading bg-main text-main-foreground">owner</span>
          <Icon name="mdi:chevron-down" class="transition-transform" :class="{ 'rotate-180': dropdownOpen }" />
        </button>

        <div
          v-if="dropdownOpen"
          class="absolute right-0 top-full mt-2 w-44 rounded-base border-2 border-border bg-secondary-background shadow-shadow overflow-hidden font-base z-10"
        >
          <button
            class="flex w-full items-center gap-2 px-3 py-2 text-sm text-left cursor-pointer hover:bg-main hover:text-main-foreground disabled:opacity-50 disabled:pointer-events-none"
            :disabled="loggingOut"
            @click="logout"
          >
            <Icon name="mdi:logout" />
            {{ loggingOut ? 'Logging out...' : 'Logout' }}
          </button>
        </div>
      </div>
      <template v-else>
        <a class="btn-neo bg-secondary-background text-foreground px-3 py-1.5 text-sm" href="/api/auth/github">
          <Icon name="mdi:github" /> Login GitHub
        </a>
        <a class="btn-neo bg-secondary-background text-foreground px-3 py-1.5 text-sm" href="/api/auth/gitlab">
          <Icon name="mdi:gitlab" /> Login GitLab
        </a>
      </template>
    </div>
  </header>
</template>
