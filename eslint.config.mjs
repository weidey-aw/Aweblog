// ESLint 校验已关闭：忽略全部文件（nuxt.config 中也已移除 @nuxt/eslint 模块）。
// 需要恢复时，在 nuxt.config 的 modules 加回 '@nuxt/eslint'，并把本文件改回：
//   import withNuxt from './.nuxt/eslint.config.mjs'
//   export default withNuxt()
export default [
  { ignores: ['**/*'] },
]
