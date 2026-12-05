<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandColumns from '../components/BrandColumns.vue'
withDefaults(defineProps<{
  columns?: 2 | 3
  align?: 'start' | 'center' | 'end' | 'stretch'
}>(), { columns: 2, align: 'stretch' })
</script>
<template>
  <div class="slidev-layout brand-slide brand-content brand-grid">
    <BrandHeader />
    <main class="brand-grid-main">
      <div v-if="$slots.default" class="brand-grid-heading"><slot /></div>
      <BrandColumns
          :columns="columns"
          :align="align"
          :class="{ 'brand-grid-with-media': $slots.media || $slots.media1 || $slots.media2 || $slots.media3 || $slots.full }"
      >
        <template #col1><slot name="col1" /></template>
        <template #col2><slot name="col2" /></template>
        <template #col3><slot name="col3" /></template>
      </BrandColumns>
      <div v-if="$slots.media" class="brand-media-stage"><slot name="media" /></div>
      <BrandColumns v-else-if="$slots.media1 || $slots.media2 || $slots.media3" :columns="columns">
        <template #col1><slot name="media1" /></template>
        <template #col2><slot name="media2" /></template>
        <template #col3><slot name="media3" /></template>
      </BrandColumns>
      <div v-if="$slots.full" class="brand-full"><slot name="full" /></div>
    </main>
    <BrandFooter />
  </div>
</template>