<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ArrowUpRight, X } from 'lucide-vue-next'
import AppIcon from './AppIcon.vue'
import { moduleRegistry } from '@core/registry/moduleRegistry'
import { useAppShellStore } from '@core/stores/useAppShellStore'
const shell = useAppShellStore()
const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const field = ref<HTMLInputElement>()
const query = ref('')
const active = ref(0)
const results = computed(() => moduleRegistry.search(query.value))
watch(query, () => {
  active.value = 0
})
watch(
  () => shell.commandPaletteOpen,
  async (open) => {
    if (open) {
      query.value = ''
      active.value = 0
      dialog.value?.showModal()
      await nextTick()
      field.value?.focus()
    } else dialog.value?.close()
  },
)
function move(by: number) {
  if (results.value.length)
    active.value = (active.value + by + results.value.length) % results.value.length
  document.getElementById('result-' + active.value)?.scrollIntoView({ block: 'nearest' })
}
function select(index: number) {
  const item = results.value[index]
  if (item) {
    shell.setCommandPalette(false)
    void router.push(moduleRegistry.resolveRoutePath(item))
  }
}
</script>
<template>
  <dialog
    ref="dialog"
    class="palette panel"
    aria-label="全局模块搜索"
    @close="shell.setCommandPalette(false)"
    @click="$event.target === dialog && shell.setCommandPalette(false)"
  >
    <div class="palette-inner">
      <div class="palette-input">
        <Search :size="20" /><input
          ref="field"
          v-model="query"
          role="combobox"
          aria-expanded="true"
          aria-controls="module-results"
          :aria-activedescendant="results.length ? 'result-' + active : undefined"
          aria-label="模块名称或标签"
          placeholder="搜索模块名称或标签…"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="select(active)"
        /><button class="bare" aria-label="关闭搜索" @click="shell.setCommandPalette(false)">
          <X :size="17" />
        </button>
      </div>
      <div id="module-results" role="listbox" aria-label="搜索结果" class="search-results">
        <div
          v-for="(m, i) in results"
          :id="'result-' + i"
          :key="m.id"
          role="option"
          :aria-selected="i === active"
          :class="{ selected: i === active }"
          @pointermove="active = i"
          @click="select(i)"
        >
          <AppIcon :name="m.icon" /><span
            >{{ m.title }}<small>{{ m.subtitle }}</small></span
          ><ArrowUpRight :size="15" />
        </div>
      </div>
      <p v-if="!results.length" class="empty-state" role="status">
        没有匹配的模块，请尝试其他名称或标签。
      </p>
    </div>
  </dialog>
</template>
