<script setup lang="ts">
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { Activity, Search, Sun, Moon, ArrowUpRight } from 'lucide-vue-next'
import { useAppShellStore } from '@core/stores/useAppShellStore'
import CommandPalette from '@shared/ui/CommandPalette.vue'
import { moduleRegistry } from '@core/registry/moduleRegistry'

const shell = useAppShellStore()
const route = useRoute()
const currentModule = computed(() =>
  typeof route.meta.moduleId === 'string' ? moduleRegistry.getById(route.meta.moduleId) : undefined,
)
function shortcuts(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    shell.setCommandPalette(!shell.commandPaletteOpen)
  }
}
onMounted(() => window.addEventListener('keydown', shortcuts))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcuts))
watch(
  () => route.fullPath,
  () => shell.setCommandPalette(false),
)
</script>
<template>
  <div class="workspace">
    <a class="skip-link" href="#page-content">跳到主要内容</a>
    <header class="topbar">
      <RouterLink to="/" class="brand" aria-label="PowerLab 工作台首页">
        <span class="brand-mark"><Activity :size="21" /></span>
        <span class="brand-text">PowerLab<span class="brand-suffix"> / 电力电子</span></span>
      </RouterLink>
      <nav class="top-nav" :class="{ 'module-navigation': currentModule }" aria-label="主导航">
        <RouterLink to="/" :class="{ active: route.path === '/' }">主页</RouterLink>
        <h1 v-if="currentModule" class="current-function" :title="currentModule.title">
          {{ currentModule.title }}
        </h1>
      </nav>
      <div class="top-actions">
        <button class="search-launch" aria-label="搜索模块" @click="shell.setCommandPalette(true)">
          <Search :size="16" /><span>搜索功能</span><kbd>Ctrl K</kbd>
        </button>
        <button
          class="bare"
          :aria-label="shell.theme === 'dark' ? '切换浅色主题' : '切换深色主题'"
          @click="shell.toggleTheme"
        >
          <Sun v-if="shell.theme === 'dark'" :size="19" /><Moon v-else :size="19" />
        </button>
      </div>
    </header>
    <main id="page-content" tabindex="-1"><slot /></main>
    <footer class="workspace-footer">
      <span>PowerLab · 从理解原理，到探索设计</span
      ><RouterLink to="/">全部功能 <ArrowUpRight :size="13" /></RouterLink>
    </footer>
    <CommandPalette />
  </div>
</template>
