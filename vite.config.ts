import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  /**
   * 部署基准路径。
   * 本地开发与本地预览始终是 '/'；
   * 部署到 GitHub Pages 的项目页（https://<用户>.github.io/<仓库名>/）时，
   * 由 CI 注入环境变量 VITE_BASE=/<仓库名>/；
   * 部署到用户页（https://<用户>.github.io/）时保持 '/'。
   */
  base: process.env.VITE_BASE ?? '/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@core': fileURLToPath(new URL('./src/core', import.meta.url)),
      '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
      '@modules': fileURLToPath(new URL('./src/modules', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        },
      },
    },
  },
})
