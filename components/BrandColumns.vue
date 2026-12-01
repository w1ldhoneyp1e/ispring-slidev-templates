<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{
  columns?: 2 | 3
  align?: 'start' | 'center' | 'end' | 'stretch'
}>(), { columns: 2, align: 'stretch' })
const style = computed(() => ({
  gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))`,
  alignItems: props.align,
}))
</script>
<template>
  <div class="brand-flex-columns" :style="style">
    <div class="brand-flex-column"><slot name="col1" /></div>
    <div class="brand-flex-column"><slot name="col2" /></div>
    <div v-if="columns === 3" class="brand-flex-column"><slot name="col3" /></div>
  </div>
</template>
