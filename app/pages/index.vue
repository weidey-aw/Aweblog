<script setup lang="ts">
useHead({
  title: formatPageTitle(),
  meta: [{ name: 'description', content: SITE_DESCRIPTION }],
})

const skills = [
  'Java', 'Spring Boot', 'Vue 3', 'Nuxt', 'TypeScript',
  'MySQL', 'Redis', 'Docker', 'Git',
]
</script>

<template>
  <div class="page-enter">
    <!-- ── Hero ──────────────────────────────────────────────── -->
    <section class="flex flex-col items-start gap-10 pb-16 pt-6 sm:flex-row sm:items-center sm:gap-16">
      <!-- Text -->
      <div class="flex-1 space-y-5">
        <p class="text-sm font-medium text-muted">
          你好，我是
        </p>
        <h1 class="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          weidey
          <span class="block text-2xl font-normal text-muted sm:text-3xl">全栈开发者</span>
        </h1>
        <p class="max-w-md text-base leading-relaxed text-muted">
          热衷构建好用的 Web 应用，也是个二次元爱好者。
          喜欢把工程严谨和二次元审美混在一起——就像这个网站。
        </p>
        <div class="flex flex-wrap gap-3 pt-1">
          <UButton
            :to="SITE_GITHUB"
            target="_blank"
            rel="noopener"
            icon="i-lucide-github"
          >
            GitHub
          </UButton>
          <UButton
            to="/contact"
            variant="outline"
            color="neutral"
            icon="i-lucide-mail"
          >
            联系我
          </UButton>
        </div>
      </div>

      <!-- Whale mascot -->
      <div class="flex shrink-0 items-center justify-center sm:w-48">
        <div
          class="whale-float select-none"
          aria-hidden="true"
        >
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <!-- body -->
            <ellipse
              cx="58"
              cy="66"
              rx="42"
              ry="30"
              fill="var(--accent)"
              opacity="0.9"
            />
            <!-- tail -->
            <path
              d="M16 72 Q4 90 14 100 Q22 88 30 82 Q18 80 16 72Z"
              fill="var(--accent)"
              opacity="0.8"
            />
            <!-- belly -->
            <ellipse
              cx="62"
              cy="72"
              rx="28"
              ry="18"
              fill="white"
              opacity="0.35"
            />
            <!-- eye -->
            <circle
              cx="78"
              cy="58"
              r="4"
              fill="white"
            />
            <circle
              cx="79.5"
              cy="57"
              r="2"
              fill="#1a1a2e"
            />
            <!-- blush -->
            <ellipse
              cx="88"
              cy="66"
              rx="5"
              ry="3"
              fill="white"
              opacity="0.4"
            />
            <!-- fin -->
            <path
              d="M55 36 Q60 20 72 28 Q66 40 58 42Z"
              fill="var(--accent)"
              opacity="0.7"
            />
            <!-- bubble -->
            <circle
              cx="98"
              cy="40"
              r="3"
              stroke="var(--accent)"
              stroke-width="1.5"
              fill="none"
              opacity="0.7"
            />
            <circle
              cx="106"
              cy="30"
              r="2"
              stroke="var(--accent)"
              stroke-width="1.2"
              fill="none"
              opacity="0.5"
            />
          </svg>
        </div>
      </div>
    </section>

    <!-- ── Skills ─────────────────────────────────────────────── -->
    <section class="border-t border-default py-10">
      <h2 class="mb-5 text-sm font-semibold text-muted">
        技术栈
      </h2>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="s in skills"
          :key="s"
          class="skill-pill"
        >{{ s }}</span>
      </div>
    </section>

    <!-- ── Quick links ────────────────────────────────────────── -->
    <section class="grid gap-4 py-6 sm:grid-cols-2">
      <NuxtLink
        to="/works"
        class="group flex items-center justify-between rounded-xl border border-default px-5 py-4 transition-colors hover:border-accent hover:bg-accent-soft"
      >
        <div>
          <p class="font-semibold">作品集</p>
          <p class="mt-0.5 text-sm text-muted">看看我做过什么</p>
        </div>
        <UIcon
          name="i-lucide-arrow-right"
          class="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
        />
      </NuxtLink>
      <NuxtLink
        to="/contact"
        class="group flex items-center justify-between rounded-xl border border-default px-5 py-4 transition-colors hover:border-accent hover:bg-accent-soft"
      >
        <div>
          <p class="font-semibold">联系我</p>
          <p class="mt-0.5 text-sm text-muted">QQ、邮箱、B站都可以</p>
        </div>
        <UIcon
          name="i-lucide-arrow-right"
          class="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
        />
      </NuxtLink>
    </section>
  </div>
</template>
