<script setup lang="ts">
useHead({
  title: formatPageTitle('联系'),
  meta: [{ name: 'description', content: '通过 QQ、邮箱、B站 或 GitHub 联系我。' }],
})

const toast = useToast()

async function copy(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.add({ title: `${label} 已复制`, color: 'success' })
  }
  catch {
    toast.add({ title: '复制失败，请手动选择', color: 'warning' })
  }
}
</script>

<template>
  <div class="page-enter">
    <div class="pb-8 pt-2">
      <h1 class="text-3xl font-bold tracking-tight">
        联系我
      </h1>
      <p class="mt-2 text-base text-muted">
        随便哪个渠道都行，看到就会回。
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="c in CONTACT_LINKS"
        :key="c.label"
        class="flex items-center gap-4 rounded-xl border border-default p-4 transition-colors hover:border-accent"
      >
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft">
          <UIcon
            :name="c.icon"
            class="h-5 w-5 text-accent"
          />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold">
            {{ c.label }}
          </p>
          <p class="truncate text-sm text-muted">
            {{ c.value }}
          </p>
        </div>
        <div class="flex shrink-0 gap-1">
          <UButton
            v-if="c.copyable"
            variant="ghost"
            color="neutral"
            icon="i-lucide-copy"
            :aria-label="`复制${c.label}`"
            @click="copy(c.value, c.label)"
          />
          <UButton
            v-if="c.href"
            :to="c.href"
            target="_blank"
            rel="noopener"
            variant="ghost"
            color="neutral"
            icon="i-lucide-external-link"
            :aria-label="`打开${c.label}`"
          />
        </div>
      </div>
    </div>

    <p class="mt-8 text-sm text-muted">
      加 QQ 时备注一下来意，谢啦。
    </p>
  </div>
</template>
