<script setup lang="ts">
const { data, refresh } = useAuthUser()

const loggingOut = ref(false)

async function logout() {
  loggingOut.value = true
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await refresh()
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-secondary-background border-b-4 border-border">
    <NuxtLink to="/" class="font-heading text-xl text-foreground hover:text-main hover:no-underline">
      ItzKazukiLabs Projects
    </NuxtLink>

    <div class="flex items-center gap-3">
      <template v-if="data?.user">
        <img
          v-if="data.user.avatarUrl"
          :src="data.user.avatarUrl"
          :alt="data.user.username"
          class="w-8 h-8 rounded-base border-2 border-border"
        />
        <span class="text-sm inline-flex items-center gap-1.5 font-base">
          {{ data.user.username }}
          <span v-if="data.user.isOwner" class="inline-flex items-center rounded-base border-2 border-border px-2 py-0.5 text-[0.7rem] font-heading bg-main text-main-foreground">owner</span>
        </span>
        <button
          class="btn-neo bg-secondary-background text-foreground px-3 py-1.5 text-sm"
          :disabled="loggingOut"
          @click="logout"
        >
          <Icon name="mdi:logout" />
          Logout
        </button>
      </template>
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
