/**
 * 站点级常量与纯函数。
 *
 * 这里刻意保持零依赖、零 Nuxt API，方便被单元测试直接引入，
 * 同时也作为后续业务代码放置「纯逻辑」的示范位置。
 */

export const SITE_NAME = 'Aweblog'

export const SITE_DESCRIPTION = '个人网站 — Nuxt 4 + Nuxt UI v4 + Tailwind CSS v4 脚手架'

/**
 * 拼接站点内的绝对路径，兼容 GitHub Pages 的子路径部署（如 `/Aweblog/`）。
 *
 * @param path 以 `/` 开头或不带 `/` 的站点内路径
 * @param baseURL 应用的 baseURL，默认 `/`
 */
export function joinBaseURL(path: string, baseURL = '/'): string {
  const base = baseURL.endsWith('/') ? baseURL : `${baseURL}/`
  const clean = path.replace(/^\/+/, '')

  return clean ? `${base}${clean}` : base
}

/**
 * 生成页面标题，未传标题时回退为站点名。
 *
 * @param pageTitle 当前页面标题
 */
export function formatPageTitle(pageTitle?: string): string {
  const title = pageTitle?.trim()

  return title ? `${title} · ${SITE_NAME}` : SITE_NAME
}
