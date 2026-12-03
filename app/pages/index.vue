<script setup lang="ts">
import avatarUrl from '~/assets/images/avatar.webp'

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

      <!-- Avatar -->
      <div class="flex shrink-0 items-center justify-center sm:w-48">
        <div class="avatar-halo avatar-float rounded-[38px] p-3">
          <div class="avatar-frame h-32 w-32 sm:h-40 sm:w-40">
            <img
              :src="avatarUrl"
              alt="weidey 的头像"
              width="400"
              height="400"
              loading="eager"
              decoding="async"
            >
          </div>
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
