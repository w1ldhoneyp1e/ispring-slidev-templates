<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandArrows from '../components/BrandArrows.vue'
defineProps<{ year?: string | number; number?: string | number }>()
</script>
<template><div class="slidev-layout brand-slide brand-section"><BrandHeader dark :year="year" :show-year="false" /><main><slot /></main><BrandArrows class="section-arrows" /><span v-if="number !== undefined" class="section-number">{{ number }}</span></div></template>
