# Aweblog

个人网站 · **第一阶段脚手架**。

当前仓库只提供可运行的工程骨架：`dev / build / typecheck / lint / test` 全部打通，
并附带 GitHub Pages 静态部署流程。**尚未实现任何作品集业务功能**
（没有项目列表页、没有管理后台 CRUD、没有登录页）。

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

本地完整验证（等同于 CI）：

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm generate
```

### 本地预览静态产物

`pnpm preview` 走的是 `pnpm build` 的 Node 服务产物；要检查 GitHub Pages 实际收到的东西，
用任意静态服务器指向 `.output/public`（默认 baseURL `/` 时）：

```bash
pnpm generate
npx serve .output/public      # 打开 http://localhost:3000
```

若用 `NUXT_APP_BASE_URL=/Aweblog/` 生成，产物里的资源路径会带 `/Aweblog/` 前缀，
必须挂在同样的子路径下访问（GitHub Pages 正是这样托管的），直接开根路径会 404。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `NUXT_APP_BASE_URL` | `/` | 站点部署的 base path。项目站点用 `/Aweblog/`，用户站点（`<user>.github.io`）用 `/`。构建时生效 |

本地以子路径方式预览：

```bash
# PowerShell
$env:NUXT_APP_BASE_URL="/Aweblog/"; pnpm generate
# bash
NUXT_APP_BASE_URL=/Aweblog/ pnpm generate
```

## 部署到 GitHub Pages

仓库：<https://github.com/weidey-aw/Aweblog>，部署后地址：<https://weidey-aw.github.io/Aweblog/>

### 1. 打开 Pages 的 Actions 源

GitHub 仓库 → **Settings → Pages → Build and deployment → Source: GitHub Actions**。
（只需设置一次。若保持 “Deploy from a branch”，本仓库的 workflow 不会生效。）

### 2. 推送代码触发部署

```bash
git add -A
git commit -m "chore: scaffold nuxt 4 + nuxt ui v4 project"
git push -u origin main
```

workflow `.github/workflows/deploy.yml` 会在 push 到 `main` 时：

1. `pnpm install --frozen-lockfile`
2. `pnpm lint` → `pnpm typecheck` → `pnpm test`（任一失败即中止）
3. 自动判断站点类型并注入 `NUXT_APP_BASE_URL`
4. `pnpm generate` 生成 `.output/public`
5. `actions/upload-pages-artifact` + `actions/deploy-pages` 发布

也可以在 **Actions → Deploy to GitHub Pages → Run workflow** 手动触发。

### 3. base path 是怎么处理的

`nuxt.config.ts` 中：

```ts
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
// ...
app: { baseURL }
```

- 项目站点 `https://<user>.github.io/<repo>/` → workflow 注入 `/<repo>/`
- 用户站点 `https://<user>.github.io/` → workflow 注入 `/`

所以不要写死 `/Aweblog/`，否则换成用户站点或自定义域名时会全部 404。

### 4. 自定义域名（可选）

1. 在 `public/CNAME` 写入域名，例如 `example.com`（`public/` 下的文件会原样进入产物）
2. 域名 DNS 添加 CNAME 指向 `<user>.github.io`
3. Settings → Pages → Custom domain 填同一个域名并强制 HTTPS
4. 自定义域名部署在根路径，把 workflow 的 base URL 逻辑改成固定 `/`
   （或在仓库 Variables 里加 `NUXT_APP_BASE_URL=/`）

### 5. 常见问题

| 现象 | 原因 / 处理 |
| --- | --- |
| 页面白屏、控制台 404 `/_nuxt/*.js` | `baseURL` 与实际部署路径不一致；检查 `NUXT_APP_BASE_URL` |
| 静态资源 404、`_nuxt` 目录缺失 | 缺少 `public/.nojekyll`，Jekyll 忽略了 `_` 开头的目录 |
| Actions 报 `pnpm: not found` | 用 `pnpm/action-setup`（已配置），本地版本由 `packageManager` 固定 |
| `ERR_PNPM_IGNORED_BUILDS` | pnpm 12 默认拦截依赖的构建脚本；已在 `pnpm-workspace.yaml` 的 `allowBuilds` 放行 `esbuild`、`vue-demi` |
| 首次部署 404 | Pages 发布有延迟（约 1 分钟），再刷新；确认 Pages 源为 GitHub Actions |
| `Get Pages site failed ... Not Found` | 仓库还没有 Pages 站点：私有仓库需账户支持 Pages（Pro 及以上），免费账户请先把仓库改为 Public；workflow 已带 `enablement: true`，站点可自动创建，也可在 Settings → Pages → Source 选 GitHub Actions |

## 下一阶段（未实现，仅记录方向）

- 作品集数据结构与内容来源（Markdown / Content 模块）
- 项目列表页与详情页
- 后台 CRUD 与鉴权
- SEO（sitemap、OG 图）、RSS、i18n
