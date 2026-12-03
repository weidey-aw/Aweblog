/**
 * 配色方案切换：blue(默认) / purple / cyan，存 localStorage，挂 <html data-theme>。
 */
export type ThemeId = 'blue' | 'purple' | 'cyan'

export const THEME_ORDER: ThemeId[] = ['blue', 'purple', 'cyan']
export const THEME_LABELS: Record<ThemeId, string> = {
  blue: '蓝白',
  purple: '紫藤',
  cyan: '青空',
}

const STORAGE_KEY = 'aweblog:theme'

export function useColorTheme() {
  const current = useState<ThemeId>('color-theme', () => 'blue')

  const apply = (id: ThemeId) => {
    if (import.meta.client) {
      document.documentElement.setAttribute('data-theme', id)
      localStorage.setItem(STORAGE_KEY, id)
    }
    current.value = id
  }

  const init = () => {
    if (import.meta.client) {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null
      apply(saved && THEME_ORDER.includes(saved) ? saved : 'blue')
    }
  }

  const cycle = () => {
    const index = THEME_ORDER.indexOf(current.value)
    const next = THEME_ORDER[(index + 1) % THEME_ORDER.length] ?? THEME_ORDER[0] ?? 'blue'
    apply(next)
  }

  return { current, apply, init, cycle, labels: THEME_LABELS }
}
