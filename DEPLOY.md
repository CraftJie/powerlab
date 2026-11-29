# 部署到 GitHub Pages

站点地址：**https://craftjie.github.io/powerlab/**

仓库地址：https://github.com/CraftJie/powerlab

## 当前生效的部署方式

**GitHub Actions 自动构建发布。** 推送到 `main` 分支后，GitHub 会自动安装依赖、
类型检查、构建，并把 `dist` 发布到 Pages，全程不需要本地保留构建产物。

流程定义在 `.github/workflows/deploy.yml`。

Pages 设置：**Settings → Pages → Source = GitHub Actions**。

| 分支 | 内容 | 说明 |
| --- | --- | --- |
| `main` | 源码 | 日常开发分支，推送即自动发布 |
| `gh-pages` | 旧的构建产物 | 首次上线时用的分支发布方式，现已不生效，保留作为回退方案 |

## 日常更新

改完代码直接提交推送即可：

```bash
git add -A
git commit -m "feat: 描述你的改动"
git push
```

推送后打开 https://github.com/CraftJie/powerlab/actions 可以看到构建进度，
约 1～2 分钟后站点更新。

## 已经做好的适配

| 问题 | 处理 |
| --- | --- |
| 静态资源指到根路径导致白屏 | `vite.config.ts` 的 `base` 读取 `VITE_BASE`，工作流按仓库名自动注入 `/powerlab/` |
| 刷新子路由返回 404 | 构建后把 `index.html` 复制成 `404.html`，Pages 回退到它，Vue Router 再接管路由 |
| Jekyll 处理干扰 | `public/.nojekyll` |
| 跨平台换行符差异 | `.gitattributes`，`.cmd` 强制 CRLF |
| CI 中依赖安装脚本被跳过 | `pnpm-workspace.yaml` 声明 `onlyBuiltDependencies` |

`base` 的推导规则写在 `deploy.yml` 里：仓库名是 `<用户名>.github.io` 时用 `/`，
其他仓库名用 `/<仓库名>/`。所以换仓库名或换账号都不需要改配置。

本地开发完全不受影响：不设 `VITE_BASE` 时 `base` 就是 `/`，`打开网站.cmd` 照旧。

## 本地预览生产构建

需要确认构建产物没问题时：

```bash
pnpm build      # 会执行 vue-tsc 类型检查 + vite build + 生成 404.html
pnpm preview
```

`pnpm build` 生成的 `dist` 是根路径版本（`/assets/...`），只适合本地 `preview`。
发布用的子路径版本由工作流在 CI 中构建，不需要本地操心。

## 备用：切回分支发布方式

如果 Actions 因为额度、权限等原因不可用，可以退回 `gh-pages` 分支发布：

1. 本地双击 **发布网站.cmd**，它会构建并把 `dist` 推送到 `gh-pages` 分支
2. 仓库 **Settings → Pages**，Source 改为 `Deploy from a branch`，分支 `gh-pages`、目录 `/ (root)`

之后每次更新都要重新运行这个脚本。

> 脚本里推送需要 GitHub 凭据。若提示认证失败，先在终端执行 `gh auth setup-git`。
> Git Bash 里手动构建要加 `MSYS_NO_PATHCONV=1` 前缀，否则 `/powerlab/` 会被当成路径改写。

## 常见问题

**页面空白，控制台报 404 找不到 `/assets/xxx.js`**
`base` 与仓库名不匹配。检查 `deploy.yml` 里 `VITE_BASE` 的推导逻辑，或仓库名是否改过。

**首页正常，点进某个工具后刷新变成 404**
`dist/404.html` 没有生成。确认构建命令是 `package.json` 里的 `build`，
它在 `vite build` 之后会执行 `node scripts/postbuild.mjs`。

**Actions 报 `ERR_PNPM_OUTDATED_LOCKFILE`**
`package.json` 的依赖与 `pnpm-lock.yaml` 不一致。本地执行 `pnpm install`
后提交更新过的锁文件。

**发布成功但页面还是旧的**
浏览器缓存，用无痕窗口确认；或在 Actions 里重新运行一次工作流。

## 自定义域名

在 `public/` 下放一个 `CNAME` 文件，内容写域名（如 `powerlab.example.com`），
再在仓库 Settings → Pages 里填同一个域名，`base` 保持推导结果不变。
