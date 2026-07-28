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
  <header class="flex items-center justify-between px-6 py-4 border-b border-border">
    <NuxtLink to="/" class="font-semibold text-text hover:text-accent hover:no-underline">ItzKazukiLabs Projects</NuxtLink>

    <div class="flex items-center gap-3">
      <template v-if="data?.user">
        <img
          v-if="data.user.avatarUrl"
          :src="data.user.avatarUrl"
          :alt="data.user.username"
          class="w-7 h-7 rounded-full"
        />
        <span class="text-sm inline-flex items-center gap-1.5">
          {{ data.user.username }}
          <span v-if="data.user.isOwner" class="text-[0.7rem] px-1.5 py-0.5 rounded-full bg-accent text-[#041322] font-semibold">owner</span>
        </span>
        <button
          class="inline-flex items-center gap-1.5 border border-border bg-surface text-text px-3 py-1.5 rounded-md text-[0.85rem] cursor-pointer hover:border-accent hover:no-underline disabled:opacity-60 disabled:cursor-default"
          :disabled="loggingOut"
          @click="logout"
        >
          <Icon name="mdi:logout" />
          Logout
        </button>
      </template>
      <template v-else>
        <a
          class="inline-flex items-center gap-1.5 border border-border bg-surface text-text px-3 py-1.5 rounded-md text-[0.85rem] hover:border-accent hover:no-underline"
          href="/api/auth/github"
        ><Icon name="mdi:github" /> Login GitHub</a>
        <a
          class="inline-flex items-center gap-1.5 border border-border bg-surface text-text px-3 py-1.5 rounded-md text-[0.85rem] hover:border-accent hover:no-underline"
          href="/api/auth/gitlab"
        ><Icon name="mdi:gitlab" /> Login GitLab</a>
      </template>
    </div>
  </header>
</template>
