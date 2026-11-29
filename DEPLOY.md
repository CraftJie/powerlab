# 部署到 GitHub Pages

站点已上线：**https://craftjie.github.io/powerlab/**

仓库：https://github.com/CraftJie/powerlab

## 当前生效的部署方式

`gh-pages` 分支 + Pages 分支发布。仓库里有两个长期分支：

| 分支 | 内容 | 作用 |
| --- | --- | --- |
| `main` | 源码 | 日常开发，改这里 |
| `gh-pages` | 构建产物 | Pages 从这里取文件对外提供站点 |

Pages 设置：**Settings → Pages → Source = Deploy from a branch，分支 `gh-pages`，目录 `/ (root)`**。

也就是说，`main` 上改完代码不会自动上线，需要重新构建并推送 `gh-pages`（见下方"更新网站"）。

## 已经做好的适配

| 问题 | 处理 |
| --- | --- |
| 静态资源指到根路径导致白屏 | `vite.config.ts` 的 `base` 读取 `VITE_BASE`，发布时注入 `/powerlab/` |
| 刷新子路由返回 404 | 构建后把 `index.html` 复制成 `404.html`，Pages 回退到它，Vue Router 再接管路由 |
| Jekyll 处理干扰 | `public/.nojekyll` |
| 中文文件名 | `.gitattributes` 统一换行符，避免跨平台差异 |

本地开发完全不受影响：不设 `VITE_BASE` 时 `base` 就是 `/`，`打开网站.cmd` 照旧。

## 更新网站

双击 **发布网站.cmd**。它会依次执行构建、生成 `404.html`、把 `dist` 推送到 `gh-pages` 分支，
推到 GitHub 后 Pages 会自动重建，约一分钟后生效。

脚本内部等价于：

```bash
VITE_BASE=/powerlab/ pnpm build          # 构建（含 postbuild 生成 404.html）
cd dist && git init -b gh-pages && git add -A
git commit -m "deploy"
git push -f https://github.com/CraftJie/powerlab.git gh-pages
```

> Windows PowerShell 设置环境变量的写法是 `$env:VITE_BASE="/powerlab/"`，
> 命令提示符用 `set VITE_BASE=/powerlab/`。
> Git Bash 里直接写 `VITE_BASE=/powerlab/ pnpm build` 会被当成路径改写，
> 需要加 `MSYS_NO_PATHCONV=1` 前缀。

推送需要 GitHub 凭据。若提示认证失败，先在终端执行一次 `gh auth setup-git`。

## 可选的升级：改成推送即自动发布

仓库里已经准备好了 `.github/workflows/deploy.yml`，推送后由 GitHub Actions
自动完成 `pnpm install`、构建和发布，不再需要手动跑 `发布网站.cmd`。

启用步骤：

1. 把本地仓库推送上去（该文件当前还没上传）：`git push origin main`
2. 仓库 **Settings → Pages**，把 **Source** 改为 **`GitHub Actions`**
3. 之后每次 push 到 `main` 都会自动发布

工作流里 `VITE_BASE` 会按仓库名自动推导：仓库名是 `<用户名>.github.io` 时用 `/`，
其他仓库名用 `/<仓库名>/`。

> 如果 `git push` 报 workflow 相关权限错误，说明本机 gh 的 token 缺少 `workflow` 权限，
> 执行 `gh auth refresh -s workflow` 重新授权后再推送。

## 换仓库名或换账号时

需要同步修改三处：

1. `DEPLOY.md` 与 `发布网站.cmd` 里的仓库地址
2. 发布时的 `VITE_BASE`：仓库名是 `<用户名>.github.io` 时用 `/`，否则用 `/<仓库名>/`
3. 工作流会自动推导，无需改动

## 常见问题

**页面空白，控制台报 404 找不到 `/assets/xxx.js`**
`base` 与仓库名不匹配。确认构建时 `VITE_BASE=/powerlab/`（对应仓库名 powerlab）。

**首页正常，点进某个工具后刷新变成 404**
`dist/404.html` 没有生成。确认构建走的是 `package.json` 里的 `build`，
它会在 `vite build` 之后执行 `node scripts/postbuild.mjs`。

**发布成功但仍是旧内容**
浏览器缓存。用无痕窗口确认，或在 Pages 设置里重新触发一次部署。
