<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { ExternalLink } from 'lucide-vue-next'
import type { FeatureModuleManifest } from '@core/types/module'
import { useAppShellStore } from '@core/stores/useAppShellStore'
import workbenchUrl from './filter-workbench.html?url'

defineProps<{ module: FeatureModuleManifest }>()
const shell = useAppShellStore()
const route = useRoute()
const frame = ref<HTMLIFrameElement>()
const frameHeight = ref(1350)
const loaded = ref(false)
// The initial theme is set before the embedded document paints; subsequent changes use messages.
const initialTheme = shell.theme
const source = computed(() => `${workbenchUrl}?theme=${initialTheme}${route.hash}`)
function sendTheme() {
  frame.value?.contentWindow?.postMessage(
    { type: 'powerlab:theme', theme: shell.theme },
    window.location.origin,
  )
}
function onLoad() {
  loaded.value = true
  sendTheme()
}
function receive(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== frame.value?.contentWindow) return
  const message = event.data
  if (!message || typeof message !== 'object') return
  if (
    message.type === 'powerlab:resize' &&
    typeof message.height === 'number' &&
    Number.isFinite(message.height)
  ) {
    frameHeight.value = Math.max(400, Math.min(20000, Math.ceil(message.height)))
  }
  if (message.type === 'powerlab:search') shell.setCommandPalette(!shell.commandPaletteOpen)
}
watch(() => shell.theme, sendTheme)
onMounted(() => window.addEventListener('message', receive))
onBeforeUnmount(() => window.removeEventListener('message', receive))
</script>
<template>
  <article class="filter-workbench" :aria-label="module.title">
    <p class="loading-note" v-if="!loaded" role="status">正在加载滤波器工作台…</p>
    <iframe
      ref="frame"
      :src="source"
      :style="{ height: frameHeight + 'px' }"
      title="滤波器交互工作台：参数、响应、原理与导出"
      allow="clipboard-write"
      @load="onLoad"
    />
    <footer class="workbench-note">
      <span>基于理想传递函数的交互演示；不含元件容差与硬件非理想效应。</span
      ><a :href="source" target="_blank" rel="noopener">独立窗口<ExternalLink :size="12" /></a>
    </footer>
  </article>
</template>
<style scoped>
.filter-workbench {
  min-width: 0;
}
iframe {
  display: block;
  width: 100%;
  border: 0;
  min-width: 0;
  color-scheme: light dark;
}
.workbench-note {
  padding-top: 20px;
  margin-top: 6px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: var(--muted);
  font-size: 10px;
}
.workbench-note a {
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
.loading-note {
  padding: 18px;
  color: var(--muted);
}
@media (max-width: 640px) {
  .workbench-note {
    flex-wrap: wrap;
  }
}
</style>
