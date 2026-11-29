# 部署到 GitHub Pages

本目录是独立的 Vue 3 + Vite 项目，可单独作为一个 GitHub 仓库发布。
推荐使用 GitHub Actions 自动构建，推送代码后由 GitHub 完成 `pnpm install`、`vite build`
并把 `dist` 发布为静态站点，本机不需要保留构建产物。

- 项目页地址：`https://<用户名>.github.io/<仓库名>/`
- 用户页地址：`https://<用户名>.github.io/`（仅当仓库名就叫 `<用户名>.github.io`）

## 已经做好的适配

| 问题 | 处理 |
| --- | --- |
| 静态资源指到根路径导致白屏 | `vite.config.ts` 的 `base` 改为读取 `VITE_BASE`，由 CI 自动注入 `/<仓库名>/` |
| 刷新子路由返回 404 | 构建后把 `index.html` 复制为 `404.html`，Pages 回退到它，Vue Router 再接管路由 |
| Pages 发布权限与流程 | `.github/workflows/deploy.yml` 使用官方 `deploy-pages` 流程，只需在仓库设置里把 Source 选为 GitHub Actions |
| Jekyll 处理干扰 | `public/.nojekyll`，保证以 `_` 开头的资源不被忽略 |

本地开发完全不受影响：不设 `VITE_BASE` 时 `base` 就是 `/`，
`打开网站.cmd` 和 `pnpm dev` 的行为与之前一致。

## 方式一：GitHub Actions（推荐）

### 1. 创建仓库并推送

在 GitHub 上新建**公开**仓库（免费账号的 Pages 只对公开仓库开放），然后在本目录执行：

```bash
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

如果本机还没有提交过，先在项目目录执行：

```bash
git add -A
git commit -m "init"
```

### 2. 开启 Pages

进入仓库 **Settings → Pages**，把 **Source** 从 `Deploy from a branch` 改为 **`GitHub Actions`**。

### 3. 等待发布

推送后 **Actions** 页面会出现 `Deploy to GitHub Pages`，约 1 分钟后完成，
站点地址显示在该次运行的 `deploy` 任务里。之后每次 push 到 `main` 都会自动重新发布。

首次推送前的自查（可选，确认能在 CI 环境构建通过）：

```bash
pnpm build
```

## 方式二：手动推送构建产物（不用 Actions）

适合不熟悉 Actions、或想精确控制发布内容的情况。

```bash
# 在项目目录构建，仓库名替换成你自己的
VITE_BASE=/<仓库名>/ pnpm build

# 把 dist 单独发布到 gh-pages 分支
cd dist
git init -b gh-pages
git add -A
git commit -m "deploy"
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -f origin gh-pages
```

然后在 **Settings → Pages** 里选择 `Deploy from a branch`，分支选 `gh-pages`、目录选 `/ (root)`。

> Windows PowerShell 设置环境变量的写法是 `$env:VITE_BASE="/<仓库名>/"`，
> 命令提示符用 `set VITE_BASE=/<仓库名>/`。
> 注意不要在 Git Bash 里直接写 `VITE_BASE=/仓库名/ pnpm build`，
> Git Bash 会把 `/仓库名/` 当成路径转换掉，需要加 `MSYS_NO_PATHCONV=1` 前缀。

## 部署到用户页或自定义域名

- 用户页（仓库名 = `<用户名>.github.io`）：`base` 保持 `/`，工作流会自动判断，无需改动。
- 自定义域名：在 `public/` 下放一个 `CNAME` 文件，内容写域名，`base` 同样保持 `/`。

## 常见问题

**页面空白，控制台报 404 找不到 `/assets/xxx.js`**
`base` 与仓库名不匹配。确认工作流里的 `VITE_BASE` 注入正确，
或手动构建时传入了 `/<仓库名>/`。

**首页正常，点进某个工具后刷新变成 404**
`dist/404.html` 没有生成。确认构建命令走的是 `package.json` 里的 `build`
（它会在 `vite build` 之后执行 `node scripts/postbuild.mjs`）。

**Actions 报 `ERR_PNPM_OUTDATED_LOCKFILE`**
`package.json` 的依赖与 `pnpm-lock.yaml` 不一致。本地执行 `pnpm install`
后提交更新过的锁文件。

**发布成功但仍是旧内容**
浏览器缓存。用无痕窗口确认，或在 Pages 设置里重新触发一次部署。
