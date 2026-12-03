// https://nuxt.com/docs/api/configuration/nuxt-config
const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/eslint',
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
        { name: 'description', content: '个人网站 — Nuxt 4 + Nuxt UI v4 + Tailwind CSS v4 脚手架' },
        { name: 'theme-color', content: '#10b981' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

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

  eslint: {
    config: {
      stylistic: true,
    },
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
