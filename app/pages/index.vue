<script setup lang="ts">
import avatarUrl from '~/assets/images/avatar.webp'

useHead({
  title: formatPageTitle(),
  meta: [{ name: 'description', content: SITE_DESCRIPTION }],
})

/** 问候语只在客户端按本地时间计算，服务端统一输出「你好」，避免 hydration 不一致 */
const greeting = ref('你好')
onMounted(() => {
  const h = new Date().getHours()
  greeting.value = h < 6
    ? '夜深了'
    : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好'
})

/** 首屏飘落粒子：位置固定写死（不用 Math.random），SSR 与客户端一致 */
const sparkles = [
  { left: '6%', size: '6px', dur: '14s', delay: '0s', drift: '40px' },
  { left: '18%', size: '4px', dur: '11s', delay: '3s', drift: '-20px' },
  { left: '31%', size: '5px', dur: '16s', delay: '6s', drift: '30px' },
  { left: '47%', size: '3px', dur: '12s', delay: '1.5s', drift: '-35px' },
  { left: '62%', size: '6px', dur: '15s', delay: '8s', drift: '25px' },
  { left: '74%', size: '4px', dur: '13s', delay: '4.5s', drift: '-30px' },
  { left: '86%', size: '5px', dur: '17s', delay: '2s', drift: '20px' },
  { left: '94%', size: '3px', dur: '12s', delay: '9s', drift: '-15px' },
]

const skills = [
  'Java', 'Spring Boot', 'Vue 3', 'Nuxt', 'TypeScript',
  'MySQL', 'Redis', 'Docker', 'Git',
]

const entries = [
  { to: '/works', icon: 'i-lucide-folder-open', title: '作品集', desc: '看看我做过什么' },
  { to: '/contact', icon: 'i-lucide-message-circle', title: '联系我', desc: 'QQ、邮箱、B站都可以' },
]
</script>

<template>
  <div class="page-enter">
    <!-- ── Hero ──────────────────────────────────────────────── -->
    <section class="relative -mx-4 overflow-hidden px-4 pb-12 pt-4 text-center sm:-mx-6 sm:px-6 sm:pt-8">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <span
          v-for="(p, i) in sparkles"
          :key="i"
          class="sparkle"
          :style="{ 'left': p.left, '--size': p.size, '--dur': p.dur, '--delay': p.delay, '--drift': p.drift }"
        />
      </div>

      <div class="relative">
        <div class="avatar-halo avatar-float mx-auto w-fit rounded-full p-2.5">
          <div class="avatar-frame is-round h-28 w-28 sm:h-32 sm:w-32">
            <img
              :src="avatarUrl"
              alt="weidey 的头像"
              width="400"
              height="400"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            >
          </div>
        </div>

        <p class="eyebrow mt-7">
          WEIDEY · PORTFOLIO
        </p>
        <h1 class="text-gradient mt-3 text-4xl font-black leading-tight tracking-tight sm:text-6xl">
          weidey 的小站
        </h1>
        <p class="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          {{ greeting }}，欢迎来逛逛 —— 全栈开发 · 二次元爱好者 · 把工程严谨和二次元审美混在一起
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            to="/works"
            class="btn-glow"
          >
            看看我的作品
            <UIcon
              name="i-lucide-arrow-right"
              class="h-4 w-4"
            />
          </NuxtLink>
          <NuxtLink
            to="/contact"
            class="btn-ghost"
          >
            <UIcon
              name="i-lucide-mail"
              class="h-4 w-4"
            />
            联系我
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ── Skills ─────────────────────────────────────────────── -->
    <section class="glass-card mt-12 p-6 sm:p-8">
      <p class="eyebrow">
        SKILLS
      </p>
      <h2 class="mt-2 text-xl font-bold tracking-tight">
        技术栈
      </h2>
      <div class="mt-5 flex flex-wrap gap-2">
        <span
          v-for="s in skills"
          :key="s"
          class="skill-pill"
        >{{ s }}</span>
      </div>
    </section>

    <!-- ── Entries ────────────────────────────────────────────── -->
    <section class="mt-6 grid gap-4 sm:grid-cols-2">
      <NuxtLink
        v-for="e in entries"
        :key="e.to"
        :to="e.to"
        class="glass-card is-interactive group flex items-center gap-4 px-5 py-5"
      >
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <UIcon
            :name="e.icon"
            class="h-5 w-5"
          />
        </span>
        <div class="min-w-0 flex-1">
          <p class="font-semibold">
            {{ e.title }}
          </p>
          <p class="mt-0.5 text-sm text-muted">
            {{ e.desc }}
          </p>
        </div>
        <UIcon
          name="i-lucide-arrow-right"
          class="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent"
        />
      </NuxtLink>
    </section>
  </div>
</template>
