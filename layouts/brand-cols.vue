<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'

withDefaults(defineProps<{
  columns?: 2 | 3
  align?: 'start' | 'center' | 'end' | 'stretch'
  template?: string
}>(), { columns: 2, align: 'stretch' })
</script>

<template>
  <div class="slidev-layout brand-slide brand-content brand-cols">
    <BrandHeader />
    <main class="brand-cols-main">
      <slot />
    </main>
    <BrandFooter />
  </div>
</template>