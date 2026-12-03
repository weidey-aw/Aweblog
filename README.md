# Aweblog

## 技术栈

| 领域 | 选型 |
| --- | --- |
| 运行时 | Node.js ≥ 24.15（本仓库锁定 `.nvmrc` / `packageManager`） |
| 框架 | Nuxt 4（Vue 3 + TypeScript，`app/` 为源码目录） |
| UI | Nuxt UI v4 |
| 样式 | Tailwind CSS v4（通过 `@nuxt/ui` 接入） |
| 包管理 | pnpm 12 |
| 质量 | ESLint（`@nuxt/eslint` flat config）+ vue-tsc + Vitest |
| 部署 | GitHub Pages（GitHub Actions → `nuxt generate` 静态产物） |

## 目录结构

```text
.
├─ app/                     # Nuxt 4 源码目录（srcDir）
│  ├─ app.vue               # 应用入口：<UApp> + <NuxtLayout> + <NuxtPage>
│  ├─ app.config.ts         # Nuxt UI 主题色配置
│  ├─ assets/css/main.css   # Tailwind v4 + Nuxt UI 样式入口
│  ├─ layouts/default.vue   # 页头 / 内容区 / 页脚骨架
│  ├─ pages/index.vue       # 首页占位（非业务页面）
│  └─ utils/site.ts         # 纯函数（站点名、标题、baseURL 拼接）
├─ public/                  # 原样拷贝到产物根目录
│  ├─ .nojekyll             # 必须：否则 GitHub Pages 会忽略 _nuxt/
│  ├─ favicon.svg
│  └─ robots.txt
├─ tests/unit/site.test.ts  # 示例单元测试（Vitest）
├─ .github/workflows/deploy.yml
├─ eslint.config.mjs
├─ nuxt.config.ts
├─ tsconfig.json
├─ vitest.config.ts
├─ pnpm-workspace.yaml      # pnpm 12 设置（allowBuilds 等）
└─ package.json
```

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `pnpm install` | 安装依赖（`postinstall` 会执行 `nuxt prepare` 生成类型） |
| `pnpm dev` | 启动开发服务器 <http://localhost:3000> |
| `pnpm build` | 生产构建（Node server 产物，`.output/`） |
| `pnpm generate` | 生成纯静态站点到 `.output/public`（Pages 用这个） |
| `pnpm preview` | 预览 `pnpm build` 的 Node 产物（静态产物见下） |
| `pnpm typecheck` | `nuxt typecheck`（vue-tsc，基于 `.nuxt/tsconfig.*`） |
| `pnpm lint` / `pnpm lint:fix` | ESLint 检查 / 自动修复 |
| `pnpm test` / `pnpm test:watch` | 运行 Vitest / 监听模式 |
