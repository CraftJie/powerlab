<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
</script>
<template>
  <section class="detail-head">
    <span class="eyebrow">404</span>
    <h1>页面未找到</h1>
    <p>这个地址可能已更改，或对应的模块已移除。</p>
    <RouterLink class="button" to="/"><ArrowLeft :size="16" />返回主页</RouterLink>
  </section>
</template>
