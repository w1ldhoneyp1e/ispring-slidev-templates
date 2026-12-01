<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandArrows from '../components/BrandArrows.vue'
defineProps<{ year?: string | number }>()
</script>
<template><div class="slidev-layout brand-slide brand-end"><BrandHeader dark :year="year" :show-year="false" /><main class="end-columns"><div><slot /></div><div v-if="$slots.right"><slot name="right" /></div></main><BrandArrows class="section-arrows" /></div></template>
