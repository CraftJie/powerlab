<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, X, Wrench, BookOpen } from 'lucide-vue-next'
import ModuleCard from '@shared/ui/ModuleCard.vue'
import { moduleRegistry } from '@core/registry/moduleRegistry'
const query = ref('')
const modules = computed(() => moduleRegistry.search(query.value))
const groups = computed(() =>
  [
    { domain: 'tool', label: '工具', description: '计算与分析', icon: Wrench },
    { domain: 'knowledge', label: '知识', description: '原理与拓扑', icon: BookOpen },
  ]
    .map((group) => ({
      ...group,
      items: modules.value.filter((module) => module.domain === group.domain),
    }))
    .filter((group) => group.items.length),
)
</script>
<template>
  <div class="home-page">
    <header class="home-toolbar">
      <div class="home-title">
        <h1>全部功能</h1>
        <span>{{ moduleRegistry.getAll().length }}</span>
      </div>
      <label class="home-search">
        <Search :size="16" aria-hidden="true" />
        <input v-model="query" type="search" placeholder="查找功能…" aria-label="查找功能" />
      </label>
    </header>
    <div v-if="modules.length" class="home-groups">
      <section
        v-for="group in groups"
        :key="group.domain"
        class="home-group"
        :aria-labelledby="`group-${group.domain}`"
      >
        <header class="home-group-heading">
          <h2 :id="`group-${group.domain}`">
            <component :is="group.icon" :size="16" />{{ group.label
            }}<span>{{ group.items.length }}</span>
          </h2>
          <p>{{ group.description }}</p>
        </header>
        <div class="home-module-grid">
          <ModuleCard v-for="module in group.items" :key="module.id" :module="module" />
        </div>
      </section>
    </div>
    <div v-else class="panel empty-state" role="status">
      <p>没有找到匹配的功能。</p>
      <button class="text-link" @click="query = ''"><X :size="14" />清除搜索</button>
    </div>
  </div>
</template>
