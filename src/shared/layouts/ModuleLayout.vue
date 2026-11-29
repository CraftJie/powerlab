<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { moduleRegistry } from '@core/registry/moduleRegistry'
import type { FeatureModuleManifest } from '@core/types/module'
import AppIcon from '@shared/ui/AppIcon.vue'
const props = defineProps<{ module: FeatureModuleManifest }>()
const related = computed(() =>
  (props.module.relatedModules ?? []).flatMap((link) => {
    const target = moduleRegistry.getById(link.targetId)
    return target ? [{ label: link.relationLabel, target }] : []
  }),
)
</script>
<template>
  <article :aria-label="module.title">
    <div class="page-stack">
      <slot />
      <section v-if="related.length">
        <h2>相关模块</h2>
        <RouterLink
          v-for="item in related"
          :key="item.target.id"
          class="related-link panel"
          :to="moduleRegistry.resolveRoutePath(item.target)"
          ><AppIcon :name="item.target.icon" /><span
            >{{ item.label }} · {{ item.target.title }}</span
          ><ArrowRight :size="16"
        /></RouterLink>
      </section>
    </div>
  </article>
</template>
