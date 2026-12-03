<script setup lang="ts">
useHead({
  title: formatPageTitle('作品'),
  meta: [{ name: 'description', content: '我做过的项目和作品。' }],
})

interface Project {
  name: string
  desc: string
  tags: string[]
  link?: string
  wip?: boolean
}

const projects: Project[] = [
  {
    name: 'AweNovel',
    desc: '基于 Spring Boot + Vue 3 开发的GalGame社区',
    tags: ['Java', 'Spring Boot', 'Vue 3', 'MySQL'],
    link: 'https://github.com/weidey-aw/AweNovel',
  },
  {
    name: 'Aweblog',
    desc: '就是这个网站本身。Nuxt 4 + Nuxt UI v4 + Tailwind CSS v4，部署在 GitHub Pages。',
    tags: ['Nuxt 4', 'TypeScript', 'Tailwind v4'],
    link: 'https://github.com/weidey-aw/Aweblog',
  },
  {
    name: '更多项目',
    desc: '持续在做中，欢迎来 GitHub 看看。',
    tags: ['持续更新'],
    wip: true,
  },
]
</script>

<template>
  <div class="page-enter">
    <div class="pb-8 pt-2">
      <h1 class="text-3xl font-bold tracking-tight">
        作品集
      </h1>
      <p class="mt-2 text-base text-muted">
        做过的东西，放在这里。
      </p>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <div
        v-for="p in projects"
        :key="p.name"
        class="flex flex-col rounded-xl border border-default p-5 transition-colors"
        :class="p.wip ? 'opacity-60' : 'hover:border-accent'"
      >
        <div class="flex items-start justify-between gap-3">
          <h2 class="font-semibold">
            {{ p.name }}
          </h2>
          <span
            v-if="p.wip"
            class="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent"
          >进行中</span>
          <NuxtLink
            v-else-if="p.link"
            :to="p.link"
            target="_blank"
            rel="noopener"
            class="shrink-0 text-muted transition-colors hover:text-accent"
            aria-label="查看项目"
          >
            <UIcon
              name="i-lucide-external-link"
              class="h-4 w-4"
            />
          </NuxtLink>
        </div>
        <p class="mt-2 flex-1 text-sm leading-relaxed text-muted">
          {{ p.desc }}
        </p>
        <div class="mt-4 flex flex-wrap gap-1.5">
          <span
            v-for="t in p.tags"
            :key="t"
            class="skill-pill"
          >{{ t }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
