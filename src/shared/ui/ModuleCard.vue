<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import type { FeatureModuleManifest } from '@core/types/module'
import { moduleRegistry } from '@core/registry/moduleRegistry'
import AppIcon from './AppIcon.vue'
defineProps<{ module: FeatureModuleManifest }>()
</script>
<template>
  <RouterLink :to="moduleRegistry.resolveRoutePath(module)" class="module-card panel">
    <div class="card-top">
      <span class="module-icon" :class="module.domain"
        ><AppIcon :name="module.icon" :size="20"
      /></span>
    </div>
    <h3>{{ module.title }}</h3>
    <p :title="module.summary">{{ module.summary }}</p>
    <div class="card-bottom">
      <span class="module-kind">{{ module.domain === 'tool' ? '计算与分析' : '原理参考' }}</span>
      <span class="card-action"
        >{{ module.domain === 'tool' ? '打开工具' : '查看模块' }} <ArrowUpRight :size="15"
      /></span>
    </div>
  </RouterLink>
</template>
<style scoped>
.module-card {
  padding: 17px;
  display: flex;
  flex-direction: column;
  transition:
    border-color 0.18s,
    transform 0.18s;
  min-width: 0;
}
.module-card:hover {
  border-color: var(--brand);
  transform: translateY(-2px);
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.module-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: var(--brand-soft);
  color: var(--brand);
}
.module-icon.knowledge {
  background: var(--blue-soft);
  color: var(--blue);
}
h3 {
  font-size: 14px;
  line-height: 1.5;
}
p {
  font-size: 12px;
  line-height: 1.7;
  color: var(--muted);
  margin-top: 7px;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 3.4em;
}
.card-bottom {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  color: var(--muted);
}
.card-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--brand);
  font-size: 11px;
  white-space: nowrap;
}
.module-kind {
  font-size: 10px;
}
</style>
