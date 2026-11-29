<script setup lang="ts">
import { computed } from 'vue'
import {
  Activity,
  ArrowDownUp,
  BookOpen,
  CircuitBoard,
  Compass,
  Cpu,
  Droplets,
  FileText,
  Filter,
  Gauge,
  Layers3,
  SlidersHorizontal,
  Wrench,
  Zap,
} from 'lucide-vue-next'
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 20 })
const icons = {
  Activity,
  ArrowDownUp,
  BookOpen,
  CircuitBoard,
  Compass,
  Cpu,
  Droplets,
  FileText,
  Filter,
  Gauge,
  Layers3,
  SlidersHorizontal,
  Wrench,
  Zap,
}
const icon = computed(() => icons[props.name as keyof typeof icons] ?? CircuitBoard)
</script>
<template><component :is="icon" :size="size" :stroke-width="1.65" aria-hidden="true" /></template>
