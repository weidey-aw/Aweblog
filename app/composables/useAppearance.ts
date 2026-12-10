/**
 * 外观设置：配色模式 / 按时间自动切换 / 自定义强调色 / 壁纸 / 液态玻璃。
 *
 * 分工：
 * - utils/themes.ts         主题纯数据
 * - composables/colorTheme  把某个主题真正落到 <html>（含圆形扩散过渡）
 * - 本文件                   决定「此刻该用哪个主题」，并管理壁纸、玻璃等附加外观
 *
 * 设置全部存 localStorage（aweblog:appearance），纯静态 GitHub Pages 即可工作。
 * 写到 <html> 上的钩子（供 main.css 使用）：
 *   style  --accent / --wallpaper-image / --wallpaper-blur / --wallpaper-dim
 *   data-  custom-accent / wallpaper="custom" / glass="on|off"
 */
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_DAY_START,
  DEFAULT_NIGHT_START,
  DEFAULT_THEME,
  FALLBACK_PAIR,
  SCHEDULE_PAIRS,
  SYSTEM_DARK,
  SYSTEM_LIGHT,
  THEMES,
  isThemeId,
  type SchedulePair,
  type ThemeId,
} from '~/utils/themes'
import type { ThemeOrigin } from '~/composables/colorTheme'

export type SchemeMode = 'manual' | 'system' | 'schedule'
export type WallpaperKind = 'none' | 'custom'

export interface WallpaperSetting {
  kind: WallpaperKind
  /** custom 时为 data URL 或 https 图片地址 */
  src: string | null
  /** 背景模糊 px（0–24） */
  blur: number
  /** 暗化遮罩 0–0.7，保证文字可读 */
  dim: number
}

export interface AppearanceSettings {
  version: 1
  mode: SchemeMode
  manualTheme: ThemeId
  pairId: string
  /** 'HH:MM' 白天主题开始时刻 */
  dayStart: string
  /** 'HH:MM' 夜间主题开始时刻 */
  nightStart: string
  customAccent: string | null
  wallpaper: WallpaperSetting
  liquidGlass: boolean
}

// 自动组合预设、跟随系统用的主题、存储键都在 utils/themes.ts：
// 首屏 boot 脚本（nuxt.config 注入）与这里共用同一份数据，刷新时算出的主题才会一致
const STORAGE_KEY = APPEARANCE_STORAGE_KEY
const HEX_RE = /^#[0-9a-f]{6}$/i
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/
const MAX_WALLPAPER_EDGE = 1920
const MODES: readonly SchemeMode[] = ['manual', 'system', 'schedule']
/** 旧版的 'portrait'（立绘壁纸）已移除，读取老设置时会在 sanitize 中回落为 'none' */
const KINDS: readonly WallpaperKind[] = ['none', 'custom']

export function defaultAppearance(): AppearanceSettings {
  return {
    version: 1,
    mode: 'manual',
    manualTheme: DEFAULT_THEME,
    pairId: FALLBACK_PAIR.id,
    dayStart: DEFAULT_DAY_START,
    nightStart: DEFAULT_NIGHT_START,
    customAccent: null,
    wallpaper: { kind: 'none', src: null, blur: 0, dim: 0.15 },
    liquidGlass: true,
  }
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** 'HH:MM' → 当天分钟数；非法返回 null */
export function toMinutes(value: string): number | null {
  const m = TIME_RE.exec(value)
  if (!m) return null
  return Number(m[1]) * 60 + Number(m[2])
}

/** 是否处于夜间段，支持跨零点（如 19:00 → 次日 07:00） */
export function isNightAt(date: Date, dayStart: string, nightStart: string): boolean {
  const day = toMinutes(dayStart)
  const night = toMinutes(nightStart)
  if (day === null || night === null || day === night) return false
  const now = date.getHours() * 60 + date.getMinutes()
  return day < night
    ? now < day || now >= night
    : now >= night && now < day
}

export function findPair(id: string): SchedulePair {
  return SCHEDULE_PAIRS.find(p => p.id === id) ?? FALLBACK_PAIR
}

/** 只放行 base64 图片或 https 地址，防止拼进 CSS url() 时被注入 */
function isSafeImageSrc(src: string): boolean {
  return /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src)
    || /^https:\/\/[^\s"'()\\]+$/i.test(src)
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** 校验并补全任意来源（localStorage / 其它标签页）的设置 */
function sanitize(raw: unknown): AppearanceSettings {
  const base = defaultAppearance()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<Record<keyof AppearanceSettings, unknown>>
  const wp = (r.wallpaper && typeof r.wallpaper === 'object' ? r.wallpaper : {}) as Partial<Record<keyof WallpaperSetting, unknown>>

  const kind = KINDS.includes(wp.kind as WallpaperKind) ? wp.kind as WallpaperKind : 'none'
  const src = typeof wp.src === 'string' && isSafeImageSrc(wp.src) ? wp.src : null

  return {
    version: 1,
    mode: MODES.includes(r.mode as SchemeMode) ? r.mode as SchemeMode : base.mode,
    manualTheme: isThemeId(r.manualTheme) ? r.manualTheme : base.manualTheme,
    pairId: typeof r.pairId === 'string' && SCHEDULE_PAIRS.some(p => p.id === r.pairId) ? r.pairId : base.pairId,
    dayStart: typeof r.dayStart === 'string' && TIME_RE.test(r.dayStart) ? r.dayStart : base.dayStart,
    nightStart: typeof r.nightStart === 'string' && TIME_RE.test(r.nightStart) ? r.nightStart : base.nightStart,
    customAccent: typeof r.customAccent === 'string' && HEX_RE.test(r.customAccent) ? r.customAccent.toLowerCase() : null,
    wallpaper: {
      kind: kind === 'custom' && !src ? 'none' : kind,
      src: kind === 'custom' ? src : null,
      blur: isNum(wp.blur) ? clamp(wp.blur, 0, 24) : base.wallpaper.blur,
      dim: isNum(wp.dim) ? clamp(wp.dim, 0, 0.7) : base.wallpaper.dim,
    },
    liquidGlass: typeof r.liquidGlass === 'boolean' ? r.liquidGlass : base.liquidGlass,
  }
}

/** 没有保存过外观设置时返回 null（便于兼容只存了主题的老访客） */
function load(): AppearanceSettings | null {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    return text ? sanitize(JSON.parse(text)) : null
  }
  catch {
    return null
  }
}

/** 返回是否完整落盘；自定义壁纸过大超出配额时，退而只存其它设置 */
function persist(s: AppearanceSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    return true
  }
  catch {
    try {
      const lite = { ...s, wallpaper: { ...s.wallpaper, kind: 'none', src: null } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lite))
    }
    catch {
      // localStorage 完全不可用（隐私模式等），仅本次访问生效
    }
    return false
  }
}

/** 把上传的图片缩到最长边 1920px 并转成 data URL（优先 webp） */
async function fileToWallpaper(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_WALLPAPER_EDGE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('当前浏览器不支持图片处理')
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const webp = canvas.toDataURL('image/webp', 0.82)
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82)
}

/** 全局监听只挂一次（多个组件调用 useAppearance 也不会重复） */
let started = false

export function useAppearance() {
  const settings = useState<AppearanceSettings>('appearance', defaultAppearance)
  /** 最近一次保存是否完整写入（壁纸太大时为 false，面板据此提示） */
  const persisted = useState('appearance-persisted', () => true)
  const theme = useColorTheme()

  const pair = computed(() => findPair(settings.value.pairId))

  const wallpaperSrc = computed<string | null>(() => {
    const wp = settings.value.wallpaper
    return wp.kind === 'custom' ? wp.src : null
  })

  const glassActive = computed(() => settings.value.liquidGlass && wallpaperSrc.value !== null)

  /** 设置面板底部的状态说明 */
  const statusText = computed(() => {
    const s = settings.value
    if (s.mode === 'manual') return `已手动锁定为「${THEMES[s.manualTheme].name}」，不受时间影响`
    if (s.mode === 'system') return `跟随系统：浅色用「${THEMES[SYSTEM_LIGHT].name}」，深色用「${THEMES[SYSTEM_DARK].name}」`
    const p = pair.value
    return `${s.dayStart} 起「${THEMES[p.day].name}」，${s.nightStart} 起「${THEMES[p.night].name}」`
  })

  const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

  /** 根据当前设置算出此刻应使用的主题 */
  function target(s: AppearanceSettings = settings.value): ThemeId {
    if (s.mode === 'system') return systemDark() ? SYSTEM_DARK : SYSTEM_LIGHT
    if (s.mode === 'schedule') {
      const p = findPair(s.pairId)
      return isNightAt(new Date(), s.dayStart, s.nightStart) ? p.night : p.day
    }
    return s.manualTheme
  }

  /** 强调色 / 壁纸 / 玻璃写到 <html> */
  function paintExtras() {
    if (!import.meta.client) return
    const root = document.documentElement
    const s = settings.value

    if (s.customAccent) {
      root.style.setProperty('--accent', s.customAccent)
      root.dataset.customAccent = ''
    }
    else {
      root.style.removeProperty('--accent')
      delete root.dataset.customAccent
    }

    const src = wallpaperSrc.value
    if (src) {
      root.style.setProperty('--wallpaper-image', `url("${src}")`)
      root.style.setProperty('--wallpaper-blur', `${s.wallpaper.blur}px`)
      root.style.setProperty('--wallpaper-dim', String(s.wallpaper.dim))
      root.dataset.wallpaper = s.wallpaper.kind
    }
    else {
      root.style.removeProperty('--wallpaper-image')
      root.style.removeProperty('--wallpaper-blur')
      root.style.removeProperty('--wallpaper-dim')
      delete root.dataset.wallpaper
    }

    root.dataset.glass = glassActive.value ? 'on' : 'off'
  }

  function sync(origin?: ThemeOrigin) {
    if (!import.meta.client) return
    theme.apply(target(), origin)
    paintExtras()
  }

  function update(patch: Partial<AppearanceSettings>, origin?: ThemeOrigin) {
    settings.value = sanitize({ ...settings.value, ...patch })
    if (!import.meta.client) return
    persisted.value = persist(settings.value)
    sync(origin)
  }

  // ── 对外动作 ─────────────────────────────────────────────

  /** 点选某个主题 = 手动锁定 */
  const pickTheme = (id: ThemeId, origin?: ThemeOrigin) =>
    update({ mode: 'manual', manualTheme: id }, origin)

  /** 切换模式；切回手动时锁定在当前正在显示的主题，避免突然跳色 */
  const setMode = (mode: SchemeMode, origin?: ThemeOrigin) =>
    update({ mode, manualTheme: mode === 'manual' ? theme.current.value : settings.value.manualTheme }, origin)

  /** 选择一组「自动组合」并进入按时间切换模式 */
  const usePair = (pairId: string, origin?: ThemeOrigin) =>
    update({ mode: 'schedule', pairId }, origin)

  /** 设置切换时刻；格式非法或两者相同返回 false */
  function setTimes(dayStart: string, nightStart: string): boolean {
    if (!TIME_RE.test(dayStart) || !TIME_RE.test(nightStart) || dayStart === nightStart) return false
    update({ dayStart, nightStart })
    return true
  }

  /** 自定义强调色（#rrggbb），传 null 恢复主题默认 */
  function setAccent(hex: string | null): boolean {
    if (hex !== null && !HEX_RE.test(hex)) return false
    update({ customAccent: hex })
    return true
  }

  /** 移除壁纸（保留模糊/暗化参数，下次设置壁纸时沿用） */
  const clearWallpaper = () =>
    update({ wallpaper: { ...settings.value.wallpaper, kind: 'none', src: null } })

  /** 上传本地图片作为壁纸；返回是否已持久化（false = 仅本次访问有效） */
  async function uploadWallpaper(file: File): Promise<boolean> {
    const src = await fileToWallpaper(file)
    update({ wallpaper: { ...settings.value.wallpaper, kind: 'custom', src } })
    return persisted.value
  }

  /** 使用 https 图片地址作为壁纸 */
  function setWallpaperUrl(url: string): boolean {
    const trimmed = url.trim()
    if (!/^https:\/\/[^\s"'()\\]+$/i.test(trimmed)) return false
    update({ wallpaper: { ...settings.value.wallpaper, kind: 'custom', src: trimmed } })
    return true
  }

  const tuneWallpaper = (opts: { blur?: number, dim?: number }) =>
    update({ wallpaper: { ...settings.value.wallpaper, ...opts } })

  const setLiquidGlass = (on: boolean) => update({ liquidGlass: on })

  const reset = (origin?: ThemeOrigin) => update(defaultAppearance(), origin)

  /** 在 app.vue 的 onMounted 中调用一次 */
  function init() {
    if (!import.meta.client || started) return
    started = true

    const saved = load()
    if (saved) {
      settings.value = saved
      // 直接落地 boot 脚本已算好的同一个主题：不走过渡动画，也不会先跳回旧主题再切回来
      theme.init(target(saved))
    }
    else {
      // 老访客只存过主题：以那个主题作为手动锁定的起点
      theme.init()
      settings.value = { ...defaultAppearance(), manualTheme: theme.current.value }
    }
    paintExtras()

    // 主题切换（含 View Transition 异步落地）后重新写入强调色 / 壁纸 / 玻璃
    watch(theme.current, paintExtras, { flush: 'post' })

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (settings.value.mode === 'system') sync()
    })

    // 定时检查是否跨过切换时刻（主题未变时 apply 会直接返回，开销很小）
    setInterval(() => {
      if (settings.value.mode === 'schedule') sync()
    }, 30_000)

    // 手机从后台切回来时立刻校正
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && settings.value.mode !== 'manual') sync()
    })

    // 其它标签页修改了设置
    window.addEventListener('storage', (e) => {
      if (e.key !== STORAGE_KEY) return
      const next = load()
      if (!next) return
      settings.value = next
      sync()
    })
  }

  return {
    settings: readonly(settings),
    persisted: readonly(persisted),
    current: theme.current,
    pair,
    pairs: SCHEDULE_PAIRS,
    wallpaperSrc,
    glassActive,
    statusText,
    init,
    pickTheme,
    setMode,
    usePair,
    setTimes,
    setAccent,
    clearWallpaper,
    uploadWallpaper,
    setWallpaperUrl,
    tuneWallpaper,
    setLiquidGlass,
    reset,
  }
}
