<script setup lang="ts">
const year = new Date().getFullYear()
const { current, cycle, labels, init } = useColorTheme()

onMounted(init)

const navItems = [
  { label: '首页', to: '/' },
  { label: '作品', to: '/works' },
  { label: '联系', to: '/contact' },
]

// Mobile menu
const menuOpen = ref(false)
</script>

<template>
  <div class="flex min-h-screen flex-col bg-default text-default">
    <!-- ── Header ─────────────────────────────────────────────── -->
    <header class="sticky top-0 z-40 border-b border-default bg-default/85 backdrop-blur-md">
      <div class="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <!-- Logo -->
        <NuxtLink
          to="/"
          class="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span class="text-accent text-lg">✦</span>
          <span>{{ SITE_NAME }}</span>
        </NuxtLink>

        <!-- Desktop nav -->
        <nav class="hidden items-center gap-1 sm:flex">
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

          <!-- Theme cycle button -->
          <UTooltip :text="`配色：${labels[current]}`">
            <button
              class="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-default text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
              :aria-label="`切换配色，当前：${labels[current]}`"
              @click="cycle"
            >
              {{ labels[current][0] }}
            </button>
          </UTooltip>
          <UColorModeButton />
        </nav>

        <!-- Mobile: color + dark + hamburger -->
        <div class="flex items-center gap-1 sm:hidden">
          <button
            class="flex h-8 w-8 items-center justify-center rounded-full border border-default text-xs font-semibold text-accent"
            :aria-label="`配色：${labels[current]}`"
            @click="cycle"
          >
            {{ labels[current][0] }}
          </button>
          <UColorModeButton />
          <UButton
            variant="ghost"
            color="neutral"
            size="sm"
            :icon="menuOpen ? 'i-lucide-x' : 'i-lucide-menu'"
            :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
            @click="menuOpen = !menuOpen"
          />
        </div>
      </div>

      <!-- Mobile dropdown -->
      <transition name="slide">
        <nav
          v-if="menuOpen"
          class="border-t border-default bg-default px-4 pb-3 pt-2 sm:hidden"
          @click="menuOpen = false"
        >
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="block rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-accent-soft hover:text-accent"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
      </transition>
    </header>

    <!-- ── Page content ───────────────────────────────────────── -->
    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <slot />
    </main>

    <!-- ── Footer ─────────────────────────────────────────────── -->
    <footer class="border-t border-default">
      <div class="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>© {{ year }} {{ SITE_NAME }}</span>
        <div class="flex items-center gap-3">
          <NuxtLink
            to="https://github.com/weidey-aw"
            target="_blank"
            rel="noopener"
            class="transition-colors hover:text-accent"
            aria-label="GitHub"
          >
            <UIcon
              name="i-lucide-github"
              class="h-4 w-4"
            />
          </NuxtLink>
          <span>Nuxt 4 · Tailwind CSS v4</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
