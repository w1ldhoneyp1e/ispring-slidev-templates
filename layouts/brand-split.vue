<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandArrows from '../components/BrandArrows.vue'
defineProps<{ year?: string | number; arrows?: boolean }>()
</script>
<template><div class="slidev-layout brand-slide brand-content brand-split"><BrandHeader :year="year" /><main class="brand-columns"><div class="brand-column"><slot /><BrandArrows v-if="arrows" class="split-arrows" /></div><div class="brand-column brand-column-right"><slot name="right" /></div></main></div></template>
