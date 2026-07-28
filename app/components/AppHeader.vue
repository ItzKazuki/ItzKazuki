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
  <header class="app-header">
    <NuxtLink to="/" class="brand">ItzKazukiLabs Projects</NuxtLink>

    <div class="actions">
      <template v-if="data?.user">
        <img
          v-if="data.user.avatarUrl"
          :src="data.user.avatarUrl"
          :alt="data.user.username"
          class="avatar"
        />
        <span class="username">
          {{ data.user.username }}
          <span v-if="data.user.isOwner" class="owner-badge">owner</span>
        </span>
        <button class="btn" :disabled="loggingOut" @click="logout">
          <Icon name="mdi:logout" />
          Logout
        </button>
      </template>
      <template v-else>
        <a class="btn" href="/api/auth/github"><Icon name="mdi:github" /> Login GitHub</a>
        <a class="btn" href="/api/auth/gitlab"><Icon name="mdi:gitlab" /> Login GitLab</a>
      </template>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--color-border);
}

.brand {
  font-weight: 600;
  color: var(--color-text);
}

.brand:hover {
  text-decoration: none;
  color: var(--color-accent);
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
}

.username {
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.owner-badge {
  font-size: 0.7rem;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  background: var(--color-accent);
  color: #041322;
  font-weight: 600;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
}

.btn:hover {
  border-color: var(--color-accent);
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
