/**
 * 站点级常量与纯函数。
 * 零依赖、零 Nuxt API，可直接被单元测试引入。
 */

export const SITE_NAME = 'weidey'
export const SITE_TAGLINE = '全栈开发者 · 二次元爱好者'
export const SITE_DESCRIPTION = '全栈开发者，热衷构建 Web 应用和探索二次元文化。'
export const SITE_GITHUB = 'https://github.com/weidey-aw'

export interface ContactLink {
  label: string
  value: string
  href?: string
  icon: string
  copyable?: boolean
}

export const CONTACT_LINKS: ContactLink[] = [
  {
    label: 'QQ',
    value: '2979918783',
    icon: 'i-lucide-message-circle',
    copyable: true,
  },
  {
    label: '邮箱',
    value: '2979918783@qq.com',
    href: 'mailto:2979918783@qq.com',
    icon: 'i-lucide-mail',
  },
  {
    label: 'B站',
    value: 'space.bilibili.com/34075390',
    href: 'https://space.bilibili.com/34075390',
    icon: 'i-lucide-tv-2',
  },
  {
    label: 'GitHub',
    value: 'weidey-aw',
    href: 'https://github.com/weidey-aw',
    icon: 'i-lucide-github',
  },
]

/**
 * 拼接站点内的绝对路径，兼容 GitHub Pages 子路径部署。
 */
export function joinBaseURL(path: string, baseURL = '/'): string {
  const base = baseURL.endsWith('/') ? baseURL : `${baseURL}/`
  const clean = path.replace(/^\/+/, '')
  return clean ? `${base}${clean}` : base
}

/**
 * 生成页面标题，未传标题时回退为站点名。
 */
export function formatPageTitle(pageTitle?: string): string {
  const title = pageTitle?.trim()
  return title ? `${title} · ${SITE_NAME}` : SITE_NAME
}
