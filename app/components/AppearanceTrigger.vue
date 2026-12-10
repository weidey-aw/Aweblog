<script setup lang="ts">
/**
 * 导航栏的「外观设置」入口：四色小色轮（取 4 套主题的主色），点击打开配色面板。
 * 中心圆点跟随当前强调色（含自定义强调色），悬停时色轮轻轻转一下。
 */
import { THEMES, THEME_ORDER } from '~/utils/themes'

defineProps<{
  /** 面板是否已打开，用于 aria-expanded */
  open?: boolean
}>()

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const { current } = useColorTheme()

const C = 12
const R = 9
const round = (n: number) => Math.round(n * 1000) / 1000
const point = (angle: number) => `${round(C + R * Math.cos(angle))} ${round(C + R * Math.sin(angle))}`

/** 把圆等分成 N 个扇形，每个扇形是一套主题的主色（从 12 点方向顺时针） */
const step = (Math.PI * 2) / THEME_ORDER.length
const segments = THEME_ORDER.map((id, i) => {
  const start = -Math.PI / 2 + i * step
  const end = start + step
  const large = step > Math.PI ? 1 : 0
  return {
    id,
    color: THEMES[id].swatch[0],
    d: `M${C} ${C} L${point(start)} A${R} ${R} 0 ${large} 1 ${point(end)} Z`,
  }
})

const label = computed(() => `外观设置（当前配色：${THEMES[current.value].name}）`)
const dotStyle = computed(() => ({ fill: `var(--accent, ${THEMES[current.value].swatch[0]})` }))
</script>

<template>
  <UTooltip :text="label">
    <button
      type="button"
      class="appearance-trigger flex h-8 w-8 items-center justify-center rounded-full border border-default transition-colors hover:bg-accent-soft"
      :aria-label="label"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      @click="emit('click', $event)"
    >
      <svg
        class="wheel h-[18px] w-[18px]"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          v-for="s in segments"
          :key="s.id"
          :d="s.d"
          :fill="s.color"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          stroke-opacity="0.12"
          stroke-width="1"
        />
        <circle
          cx="12"
          cy="12"
          r="3.6"
          style="fill: var(--ui-bg, #fff)"
        />
        <circle
          cx="12"
          cy="12"
          r="1.7"
          :style="dotStyle"
        />
      </svg>
    </button>
  </UTooltip>
</template>

<style scoped>
.wheel {
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.appearance-trigger:hover .wheel,
.appearance-trigger:focus-visible .wheel {
  transform: rotate(90deg);
}
.appearance-trigger:active .wheel {
  transform: rotate(90deg) scale(0.9);
}
@media (prefers-reduced-motion: reduce) {
  .wheel {
    transition: none;
  }
}
</style>
