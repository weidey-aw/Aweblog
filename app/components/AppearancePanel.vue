<script setup lang="ts">
/**
 * 外观设置面板：配色 / 壁纸。
 * 桌面端右侧抽屉，手机端底部半屏。状态逻辑全部在 useAppearance 中。
 */
import { THEMES, THEME_ORDER, type ThemeId } from '~/utils/themes'
import type { ThemeOrigin } from '~/composables/colorTheme'
import { SYSTEM_DARK, SYSTEM_LIGHT } from '~/utils/themes'

const open = defineModel<boolean>('open', { default: false })

type Tab = 'scheme' | 'wallpaper'
const tabs: { id: Tab, label: string, icon: string }[] = [
  { id: 'scheme', label: '配色', icon: 'i-lucide-palette' },
  { id: 'wallpaper', label: '壁纸', icon: 'i-lucide-image' },
]
const tab = ref<Tab>('scheme')

const ap = useAppearance()
const s = ap.settings

/** 鼠标点击给出坐标；键盘触发（坐标为 0）时交给默认原点 */
const originOf = (e: MouseEvent): ThemeOrigin | undefined =>
  e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : undefined

const isManual = (id: ThemeId) => s.value.mode === 'manual' && s.value.manualTheme === id
const pairLabel = (day: ThemeId, night: ThemeId) => `${THEMES[day].name} ⇄ ${THEMES[night].name}`

// ── 切换时刻 ────────────────────────────────────────────────
const dayStart = ref(s.value.dayStart)
const nightStart = ref(s.value.nightStart)
const timeError = ref('')
watch(() => [s.value.dayStart, s.value.nightStart] as const, ([d, n]) => {
  dayStart.value = d
  nightStart.value = n
})
function commitTimes() {
  if (ap.setTimes(dayStart.value, nightStart.value)) {
    timeError.value = ''
    return
  }
  timeError.value = '两个时刻需要不同且格式正确'
  dayStart.value = s.value.dayStart
  nightStart.value = s.value.nightStart
}

// ── 自定义强调色 ────────────────────────────────────────────
const accentValue = computed(() => s.value.customAccent ?? THEMES[ap.current.value].swatch[0])
const onAccentInput = (e: Event) => ap.setAccent((e.target as HTMLInputElement).value)

// ── 壁纸 ────────────────────────────────────────────────────
type Msg = { type: 'ok' | 'warn' | 'error', text: string }
const wpMessage = ref<Msg | null>(null)
const uploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const urlDraft = ref('')

async function onFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  wpMessage.value = null
  try {
    const saved = await ap.uploadWallpaper(file)
    wpMessage.value = saved
      ? { type: 'ok', text: '壁纸已保存在本机浏览器' }
      : { type: 'warn', text: '图片太大，浏览器存不下，仅本次访问有效' }
  }
  catch (err) {
    wpMessage.value = { type: 'error', text: err instanceof Error ? err.message : '图片读取失败' }
  }
  finally {
    uploading.value = false
  }
}

function applyUrl() {
  wpMessage.value = ap.setWallpaperUrl(urlDraft.value)
    ? { type: 'ok', text: '已使用该图片地址' }
    : { type: 'error', text: '请输入 https:// 开头的图片地址' }
}

const onBlur = (e: Event) => ap.tuneWallpaper({ blur: Number((e.target as HTMLInputElement).value) })
const onDim = (e: Event) => ap.tuneWallpaper({ dim: Number((e.target as HTMLInputElement).value) / 100 })

// ── 开关面板：Esc 关闭、锁滚动、聚焦关闭按钮 ───────────────
const closeBtn = ref<HTMLButtonElement | null>(null)
const onKey = (e: KeyboardEvent) => {
  if (open.value && e.key === 'Escape') open.value = false
}
watch(open, (v) => {
  if (!import.meta.client) return
  document.documentElement.style.overflow = v ? 'hidden' : ''
  if (v) nextTick(() => closeBtn.value?.focus())
})
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="open"
          class="ap-backdrop"
          @click="open = false"
        />
      </Transition>
      <Transition name="sheet">
        <aside
          v-if="open"
          class="ap-panel"
          role="search"
          aria-modal="true"
          aria-labelledby="ap-title"
        >
          <header class="flex items-center justify-between px-5 pb-3 pt-5">
            <h2
              id="ap-title"
              class="text-lg font-bold tracking-tight"
            >
              外观设置
            </h2>
            <button
              ref="closeBtn"
              class="ap-icon-btn"
              aria-label="关闭外观设置"
              @click="open = false"
            >
              <UIcon
                name="i-lucide-x"
                class="h-4 w-4"
              />
            </button>
          </header>

          <nav
            class="ap-tabs mx-5"
            role="tablist"
          >
            <button
              v-for="t in tabs"
              :key="t.id"
              role="tab"
              :aria-selected="tab === t.id"
              :class="['ap-tab', { 'is-active': tab === t.id }]"
              @click="tab = t.id"
            >
              <UIcon
                :name="t.icon"
                class="h-3.5 w-3.5"
              />
              {{ t.label }}
            </button>
          </nav>

          <div class="ap-body">
            <!-- ── 配色 ── -->
            <section v-if="tab === 'scheme'">
              <h3 class="ap-label">
                <UIcon name="i-lucide-palette" /> 配色方案
              </h3>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  :class="['ap-chip', { 'is-active': s.mode === 'system' }]"
                  :title="`浅色「${THEMES[SYSTEM_LIGHT].name}」/ 深色「${THEMES[SYSTEM_DARK].name}」`"
                  @click="ap.setMode('system', originOf($event))"
                >
                  <UIcon name="i-lucide-monitor" /> 自动
                </button>
                <button
                  v-for="id in THEME_ORDER"
                  :key="id"
                  :class="['ap-chip', { 'is-active': isManual(id) }]"
                  :title="THEMES[id].tagline"
                  @click="ap.pickTheme(id, originOf($event))"
                >
                  <span
                    class="ap-dot"
                    :style="{ background: `linear-gradient(135deg, ${THEMES[id].swatch[0]}, ${THEMES[id].swatch[1]})` }"
                  />
                  {{ THEMES[id].name }}
                </button>
              </div>

              <h3 class="ap-label">
                <UIcon name="i-lucide-repeat" /> 自动组合（跟随时间切换）
              </h3>
              <div class="grid gap-2">
                <button
                  v-for="p in ap.pairs"
                  :key="p.id"
                  :class="['ap-chip', { 'is-active': s.mode === 'schedule' && s.pairId === p.id }]"
                  @click="ap.usePair(p.id, originOf($event))"
                >
                  {{ pairLabel(p.day, p.night) }}
                </button>
              </div>

              <h3 class="ap-label">
                <UIcon name="i-lucide-clock" /> 切换时刻（时间模式下生效）
              </h3>
              <div class="grid grid-cols-2 gap-2">
                <label class="ap-field">
                  <span><UIcon name="i-lucide-sun" /> {{ THEMES[ap.pair.value.day].name }}开始</span>
                  <input
                    v-model="dayStart"
                    type="time"
                    class="ap-input"
                    @change="commitTimes"
                  >
                </label>
                <label class="ap-field">
                  <span><UIcon name="i-lucide-moon" /> {{ THEMES[ap.pair.value.night].name }}开始</span>
                  <input
                    v-model="nightStart"
                    type="time"
                    class="ap-input"
                    @change="commitTimes"
                  >
                </label>
              </div>
              <p
                class="ap-hint"
                :class="{ 'is-error': timeError }"
                aria-live="polite"
              >
                {{ timeError || ap.statusText.value }}
              </p>

              <h3 class="ap-label">
                <UIcon name="i-lucide-pipette" /> 自定义强调色
              </h3>
              <div class="flex items-center gap-2">
                <input
                  type="color"
                  class="ap-color"
                  :value="accentValue"
                  aria-label="选择强调色"
                  @input="onAccentInput"
                >
                <code class="text-xs text-muted">{{ accentValue }}</code>
                <button
                  v-if="s.customAccent"
                  class="ap-chip ml-auto !py-1.5 text-xs"
                  @click="ap.setAccent(null)"
                >
                  <UIcon name="i-lucide-rotate-ccw" /> 恢复主题色
                </button>
              </div>

              <div class="ap-card mt-5">
                <div>
                  <p class="text-sm font-semibold">
                    液态玻璃
                  </p>
                  <p class="text-xs text-muted">
                    有壁纸时启用，卡片透出壁纸而不是挡住它
                  </p>
                </div>
                <button
                  role="switch"
                  :aria-checked="s.liquidGlass"
                  aria-label="液态玻璃"
                  :class="['ap-switch', { 'is-on': s.liquidGlass }]"
                  @click="ap.setLiquidGlass(!s.liquidGlass)"
                >
                  <span />
                </button>
              </div>
            </section>

            <!-- ── 壁纸 ── -->
            <section v-else-if="tab === 'wallpaper'">
              <h3 class="ap-label">
                <UIcon name="i-lucide-image" /> 壁纸来源
              </h3>
              <div class="grid grid-cols-2 gap-2">
                <button
                  :class="['ap-chip', { 'is-active': s.wallpaper.kind === 'none' }]"
                  @click="ap.clearWallpaper()"
                >
                  无
                </button>
                <button
                  :class="['ap-chip', { 'is-active': s.wallpaper.kind === 'custom' }]"
                  :disabled="uploading"
                  @click="fileInput?.click()"
                >
                  <UIcon :name="uploading ? 'i-lucide-loader' : 'i-lucide-upload'" /> 上传
                </button>
              </div>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onFile"
              >

              <h3 class="ap-label">
                <UIcon name="i-lucide-link" /> 图片地址
              </h3>
              <form
                class="flex gap-2"
                @submit.prevent="applyUrl"
              >
                <input
                  v-model="urlDraft"
                  type="url"
                  inputmode="url"
                  placeholder="https://…"
                  class="ap-input flex-1"
                >
                <button
                  type="submit"
                  class="ap-chip is-active"
                >
                  使用
                </button>
              </form>
              <p
                v-if="wpMessage"
                :class="['ap-hint', { 'is-error': wpMessage.type === 'error', 'is-warn': wpMessage.type === 'warn' }]"
                aria-live="polite"
              >
                {{ wpMessage.text }}
              </p>

              <template v-if="ap.wallpaperSrc.value">
                <div
                  class="ap-preview"
                  :style="{ backgroundImage: `url(&quot;${ap.wallpaperSrc.value}&quot;)` }"
                />
                <label class="ap-field mt-4">
                  <span>模糊 · {{ s.wallpaper.blur }}px</span>
                  <input
                    type="range"
                    min="0"
                    max="24"
                    :value="s.wallpaper.blur"
                    @input="onBlur"
                  >
                </label>
                <label class="ap-field mt-3">
                  <span>暗化 · {{ Math.round(s.wallpaper.dim * 100) }}%</span>
                  <input
                    type="range"
                    min="0"
                    max="70"
                    :value="Math.round(s.wallpaper.dim * 100)"
                    @input="onDim"
                  >
                </label>
              </template>
            </section>
          </div>

          <footer class="flex justify-end border-t border-default px-5 py-3">
            <button
              class="text-xs text-muted transition-colors hover:text-accent"
              @click="ap.reset(originOf($event))"
            >
              <UIcon name="i-lucide-rotate-ccw" /> 恢复默认外观
            </button>
          </footer>
        </aside>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>

<style scoped>
.ap-backdrop {
  position: fixed; inset: 0; z-index: 60;
  background: rgb(15 23 42 / 0.28);
  backdrop-filter: blur(2px);
}
.ap-panel {
  position: fixed; z-index: 61; top: 0; right: 0; bottom: 0;
  display: flex; flex-direction: column;
  width: min(400px, 100vw);
  background: color-mix(in srgb, var(--ui-bg) 92%, var(--accent) 8%);
  color: var(--ui-text);
  border-left: 1px solid var(--ui-border);
  box-shadow: -12px 0 40px rgb(15 23 42 / 0.16);
}
.ap-body { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 4px 20px 20px; }

.ap-icon-btn {
  display: grid; place-items: center; width: 36px; height: 36px;
  border-radius: 999px; border: 1px solid var(--ui-border);
  background: var(--ui-bg); transition: transform .15s, border-color .15s;
}
.ap-icon-btn:hover { transform: rotate(90deg); border-color: var(--accent); }

.ap-tabs {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; padding: 4px;
  border-radius: 14px; background: color-mix(in srgb, var(--accent) 8%, transparent);
}
.ap-tab {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 8px 0; border-radius: 10px; font-size: 14px; color: var(--ui-text-muted);
  transition: background .15s, color .15s;
}
.ap-tab.is-active {
  background: var(--ui-bg); color: var(--accent); font-weight: 600;
  box-shadow: 0 1px 4px rgb(15 23 42 / 0.08), inset 0 -2px 0 var(--accent);
}

.ap-label {
  display: flex; align-items: center; gap: 6px;
  margin: 20px 0 10px; font-size: 13px; font-weight: 600; color: var(--ui-text-muted);
}
.ap-chip {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 40px; padding: 8px 12px; border-radius: 12px; font-size: 13px;
  border: 1px solid var(--ui-border); background: var(--ui-bg);
  transition: border-color .15s, background .15s, color .15s, transform .1s;
}
.ap-chip:hover { border-color: color-mix(in srgb, var(--accent) 60%, transparent); }
.ap-chip:active { transform: scale(0.97); }
.ap-chip.is-active {
  border-color: var(--accent); color: var(--accent); font-weight: 600;
  background: color-mix(in srgb, var(--accent) 12%, var(--ui-bg));
}
.ap-chip:disabled { opacity: .6; cursor: progress; }
.ap-dot { width: 12px; height: 12px; border-radius: 999px; flex: none; }

.ap-field { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--ui-text-muted); }
.ap-field > span { display: flex; align-items: center; gap: 4px; }
.ap-field input[type="range"] { accent-color: var(--accent); }
.ap-input {
  min-height: 40px; padding: 0 12px; border-radius: 12px; font-size: 15px;
  border: 1px solid var(--ui-border); background: var(--ui-bg); color: var(--ui-text);
}
.ap-input:focus { outline: none; border-color: var(--accent); }
.ap-color {
  width: 40px; height: 40px; padding: 2px; border-radius: 12px; cursor: pointer;
  border: 1px solid var(--ui-border); background: var(--ui-bg);
}
.ap-hint { margin-top: 10px; font-size: 12px; color: var(--ui-text-muted); }
.ap-hint.is-warn { color: #d97706; }
.ap-hint.is-error { color: #dc2626; }

.ap-card {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 14px; border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--accent) 25%, var(--ui-border));
  background: color-mix(in srgb, var(--accent) 6%, var(--ui-bg));
}
.ap-switch {
  position: relative; flex: none; width: 46px; height: 26px; border-radius: 999px;
  background: var(--ui-border-accented); transition: background .2s;
}
.ap-switch > span {
  position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 999px;
  background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .25); transition: transform .2s;
}
.ap-switch.is-on { background: var(--accent); }
.ap-switch.is-on > span { transform: translateX(20px); }

.ap-preview {
  margin-top: 16px; aspect-ratio: 16 / 9; border-radius: 14px;
  background-size: cover; background-position: center; border: 1px solid var(--ui-border);
}

.fade-enter-active, .fade-leave-active { transition: opacity .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.sheet-enter-active, .sheet-leave-active { transition: transform .28s cubic-bezier(.2, .8, .2, 1); }
.sheet-enter-from, .sheet-leave-to { transform: translateX(100%); }

/* 手机：底部半屏 */
@media (max-width: 639px) {
  .ap-panel {
    top: auto; left: 0; width: 100%; max-height: 88dvh;
    border-left: none; border-top: 1px solid var(--ui-border);
    border-radius: 20px 20px 0 0;
    box-shadow: 0 -12px 40px rgb(15 23 42 / 0.18);
    padding-bottom: env(safe-area-inset-bottom);
  }
  .sheet-enter-from, .sheet-leave-to { transform: translateY(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .sheet-enter-active, .sheet-leave-active, .fade-enter-active, .fade-leave-active { transition: none; }
  .ap-icon-btn:hover { transform: none; }
}
</style>
