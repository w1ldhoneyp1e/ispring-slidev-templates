<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
defineProps<{ year?: string | number }>()
</script>
<template><div class="slidev-layout brand-slide brand-content brand-diagram"><BrandHeader :year="year" /><main class="diagram-main"><div class="diagram-heading"><slot /></div><div class="diagram-stage"><slot name="diagram" /></div><div v-if="$slots.caption" class="diagram-caption"><slot name="caption" /></div></main></div></template>
