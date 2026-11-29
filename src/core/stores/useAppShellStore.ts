import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'pe-hub:theme'

/**
 * 全局外壳交互状态：主题与全局命令面板；工具参数由各模块维护。
 */
export const useAppShellStore = defineStore('app-shell', () => {
  const theme = ref<ThemeMode>('light')
  try {
    if (localStorage.getItem(THEME_STORAGE_KEY) === 'dark') theme.value = 'dark'
  } catch {
    // 浏览器禁用存储时仍可在当前页面切换主题。
  }
  const commandPaletteOpen = ref(false)

  function applyThemeToDOM(mode: ThemeMode) {
    document.documentElement.setAttribute('data-theme', mode)
    document.documentElement.classList.toggle('dark', mode === 'dark')
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  function setCommandPalette(open: boolean) {
    commandPaletteOpen.value = open
  }

  watch(
    theme,
    (mode) => {
      applyThemeToDOM(mode)
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode)
      } catch {
        // 存储不可用时保留内存中的选择。
      }
    },
    { immediate: true },
  )

  return {
    theme,
    commandPaletteOpen,
    toggleTheme,
    setCommandPalette,
  }
})
