/**
 * GitHub Pages 没有服务端重写规则。
 * 直接访问 /<仓库名>/tools/pid-simulator 这类子路由时，
 * Pages 会去找同名文件，找不到就返回 404。
 *
 * 这里把构建产物 index.html 复制一份为 404.html：
 * Pages 在找不到路径时会返回 /<仓库名>/404.html（浏览器地址保持不变），
 * Vue Router 以 base 解析 location.pathname，仍能渲染出正确的页面，
 * 于是刷新任意深层路由都不会白屏。
 */
import { copyFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = join(projectRoot, 'dist')
const indexPath = join(distDir, 'index.html')
const fallbackPath = join(distDir, '404.html')

if (!existsSync(indexPath)) {
  console.error('[postbuild] 未找到 dist/index.html，请先执行 vite build')
  process.exit(1)
}

copyFileSync(indexPath, fallbackPath)
console.log('[postbuild] 已生成 dist/404.html（SPA 路由回退）')
