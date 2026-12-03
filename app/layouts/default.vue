<script setup lang="ts">
const year = new Date().getFullYear()

const navItems = [
  { label: '首页', to: '/' },
]
</script>

<template>
  <div class="flex min-h-screen flex-col bg-default text-default">
    <header class="sticky top-0 z-40 border-b border-default bg-default/80 backdrop-blur">
      <div class="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <NuxtLink
          to="/"
          class="text-lg font-semibold tracking-tight"
        >
          {{ SITE_NAME }}
        </NuxtLink>

        <nav class="flex items-center gap-1">
          <UButton
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            variant="ghost"
            color="neutral"
            size="sm"
          >
            {{ item.label }}
          </UButton>
          <UColorModeButton />
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <slot />
    </main>

    <footer class="border-t border-default">
      <div class="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>© {{ year }} {{ SITE_NAME }}</span>
        <span>Built with Nuxt · Nuxt UI · Tailwind CSS</span>
      </div>
    </footer>
  </div>
</template>
