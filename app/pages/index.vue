<script setup lang="ts">
useHead({
  title: formatPageTitle('首页'),
  meta: [
    { name: 'description', content: SITE_DESCRIPTION },
  ],
})

const stack = [
  { label: 'Nuxt 4 · TypeScript', value: '框架' },
  { label: 'Nuxt UI v4', value: '组件' },
  { label: 'Tailwind CSS v4', value: '样式' },
  { label: 'pnpm · Vitest · ESLint', value: '工具链' },
]
</script>

<template>
  <section class="space-y-8">
    <div class="space-y-4">
      <UBadge
        variant="soft"
        color="primary"
        size="sm"
      >
        第一阶段 · 脚手架
      </UBadge>

      <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
        个人网站已就绪
      </h1>

      <p class="max-w-2xl text-base text-muted sm:text-lg">
        当前仓库只包含可运行的项目骨架：开发、构建、类型检查、代码检查与示例测试全部打通，
        业务页面（作品集、管理后台、登录）留待后续阶段实现。
      </p>

      <div class="flex flex-wrap items-center gap-3 pt-2">
        <UButton
          to="https://nuxt.com/docs"
          target="_blank"
          rel="noopener"
          icon="i-lucide-book-open"
        >
          Nuxt 文档
        </UButton>
        <UButton
          to="https://ui.nuxt.com"
          target="_blank"
          rel="noopener"
          variant="outline"
          color="neutral"
          icon="i-lucide-component"
        >
          Nuxt UI 文档
        </UButton>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <div
        v-for="item in stack"
        :key="item.label"
        class="rounded-lg border border-default p-4"
      >
        <p class="text-xs font-medium uppercase tracking-wide text-muted">
          {{ item.value }}
        </p>
        <p class="mt-1 font-medium">
          {{ item.label }}
        </p>
      </div>
    </div>
  </section>
</template>
