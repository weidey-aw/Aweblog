// https://nuxt.com/docs/api/configuration/nuxt-config
import { COLOR_MODE_STORAGE_KEY, DEFAULT_THEME, THEMES, THEME_BOOT_SCRIPT } from './app/utils/themes'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  // ESLint 校验已关闭（移除了 @nuxt/eslint 模块），恢复时加回 '@nuxt/eslint' 并还原 eslint.config.mjs
  modules: [
    '@nuxt/ui',
  ],
  devtools: { enabled: true },

  app: {
    // GitHub Pages 项目站点部署在 https://<user>.github.io/<repo>/ 子路径下，
    // 构建时通过 NUXT_APP_BASE_URL 注入（见 .github/workflows/deploy.yml）
    baseURL,
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: 'Aweblog',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'weidey 的个人网站 — 全栈开发者，作品集与联系方式。' },
        { name: 'theme-color', content: THEMES[DEFAULT_THEME].metaColor },
      ],
      script: [
        // 首屏防闪色：在样式生效、Vue hydration 之前按本地外观设置写好主题 / 强调色 / 壁纸
        {
          key: 'aweblog-theme-boot',
          innerHTML: THEME_BOOT_SCRIPT,
          tagPosition: 'head',
          tagPriority: 'critical',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  // 配色由 <html data-theme> 驱动，明暗跟随主题；color-mode 只用于 Nuxt UI 组件的明暗。
  // 默认主题「深海蓝白」是浅色，不再跟随系统，避免首屏被加上 dark class
  colorMode: {
    preference: 'light',
    fallback: 'light',
    storageKey: COLOR_MODE_STORAGE_KEY,
  },

  ui: {
    // 关闭 @nuxt/fonts 的远程字体拉取，保证构建过程不依赖外部网络
    fonts: false,
  },
  compatibilityDate: '2026-12-03',

  // 纯静态托管：prerender 时抓取站内链接，任何页面渲染失败都让构建失败
  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: true,
    },
  },

  typescript: {
    strict: true,
    // dev 时不阻塞热更新，类型检查交给 `pnpm typecheck`
    typeCheck: false,
  },

  icon: {
    // 预渲染时在服务端直接输出 inline SVG，
    // 避免构建期/运行期再去请求 Iconify API
    mode: 'svg',
    serverBundle: {
      collections: ['lucide'],
    },
  },
})
