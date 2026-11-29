<script setup lang="ts">
import { FileText } from 'lucide-vue-next'
import type { FeatureModuleManifest } from '@core/types/module'
import ModuleLayout from '@shared/layouts/ModuleLayout.vue'

defineProps<{ module: FeatureModuleManifest }>()
</script>
<template>
  <ModuleLayout :module="module">
    <section class="panel placeholder">
      <FileText :size="26" />
      <h2>Boost 原理与工作模式</h2>
      <p>此条目正文待编写，后续将整理升压拓扑、工作模式与关键波形。</p>
    </section>
  </ModuleLayout>
</template>
