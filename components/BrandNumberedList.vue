<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{
  items?: string[]
  brackets?: 'square' | 'curly'
  start?: number
  padded?: boolean
}>(), { brackets: 'square', start: 1, padded: false })
const style = computed(() => ({
  '--brand-list-open': props.brackets === 'curly' ? '"{"' : '"["',
  '--brand-list-close': props.brackets === 'curly' ? '"}"' : '"]"',
}))
</script>

<template>
  <ol :start="start" class="brand-numbered-list" :class="{ 'brand-numbered-padded': padded }" :style="style">
    <slot><li v-for="(item, index) in items" :key="index">{{ item }}</li></slot>
  </ol>
</template>
