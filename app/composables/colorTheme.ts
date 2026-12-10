/**
 * 配色方案切换：4 位 AI 娘主题（deepseek 默认 / gpt / gemini / claude）。
 *
 * - 挂 <html data-theme>，并同步 Nuxt UI 的 color-mode（主题自带明暗，不再单独开关）
 * - 存 localStorage，兼容旧版 blue / purple / cyan
 * - 支持 View Transition：传入点击坐标时从该点圆形扩散（CSS 在 main.css 中）
 */
import {
  DEFAULT_THEME,
  THEMES,
  THEME_LABELS,
  THEME_ORDER,
  THEME_STORAGE_KEY,
  resolveThemeId,
  type ThemeId,
} from '~/utils/themes'

export interface ThemeOrigin {
  x: number
  y: number
}

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => unknown
}

export function useColorTheme() {
  const current = useState<ThemeId>('color-theme', () => DEFAULT_THEME)
  const colorMode = useColorMode()
  const meta = computed(() => THEMES[current.value])

  /** 真正落地一次主题（无动画） */
  const commit = (id: ThemeId) => {
    const theme = THEMES[id]
    current.value = id
    colorMode.preference = theme.mode

    if (!import.meta.client) return

    const root = document.documentElement
    root.setAttribute('data-theme', id)
    // 直接同步明暗 class，避免等待 color-mode 的异步 watcher 造成一帧错色
    root.classList.toggle('dark', theme.mode === 'dark')
    root.classList.toggle('light', theme.mode === 'light')
    root.style.colorScheme = theme.mode

    try {
      localStorage.setItem(THEME_STORAGE_KEY, id)
    }
    catch {
      // 隐私模式等场景下 localStorage 不可用，忽略即可
    }

    let tag = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.name = 'theme-color'
      document.head.appendChild(tag)
    }
    tag.content = theme.metaColor
  }

  /** 切换主题；传入 origin（点击坐标）时用圆形扩散过渡 */
  const apply = (id: ThemeId, origin?: ThemeOrigin) => {
    if (!import.meta.client) {
      current.value = id
      return
    }
    if (id === current.value && document.documentElement.dataset.theme === id) return

    const doc = document as DocWithVT
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!doc.startViewTransition || reduceMotion) {
      commit(id)
      return
    }

    const root = document.documentElement
    const x = origin?.x ?? window.innerWidth / 2
    const y = origin?.y ?? 0
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    root.style.setProperty('--vt-x', `${x}px`)
    root.style.setProperty('--vt-y', `${y}px`)
    root.style.setProperty('--vt-r', `${radius}px`)

    doc.startViewTransition(async () => {
      commit(id)
      await nextTick()
    })
  }

  /**
   * 挂载时同步状态（首屏颜色已由 boot 脚本写好）。
   * 传入 id 时直接落地该主题（由 useAppearance 按配色模式算出），否则读取本地保存的主题。
   */
  const init = (id?: ThemeId) => {
    if (!import.meta.client) return
    if (id) {
      commit(id)
      return
    }
    const readSaved = (): string | null => {
      try {
        return localStorage.getItem(THEME_STORAGE_KEY)
      }
      catch {
        // 隐私模式等场景下 localStorage 不可用
        return null
      }
    }
    commit(resolveThemeId(readSaved() ?? document.documentElement.dataset.theme))
  }

  /** 依次切到下一个主题（兼容旧导航按钮） */
  const cycle = (origin?: ThemeOrigin) => {
    const index = THEME_ORDER.indexOf(current.value)
    const next = THEME_ORDER[(index + 1) % THEME_ORDER.length] ?? DEFAULT_THEME
    apply(next, origin)
  }

  return {
    current,
    meta,
    themes: THEMES,
    order: THEME_ORDER,
    labels: THEME_LABELS,
    apply,
    init,
    cycle,
  }
}
