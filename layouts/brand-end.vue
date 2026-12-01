<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandSymbol from '../components/BrandSymbol.vue'
withDefaults(defineProps<{ symbol?: string | false }>(), { symbol: undefined })
</script>
<template><div class="slidev-layout brand-slide brand-end"><BrandHeader dark /><main class="end-columns"><div><slot /></div><div v-if="$slots.right"><slot name="right" /></div></main><div v-if="$slots.symbol || symbol !== false" class="section-symbol"><slot name="symbol"><BrandSymbol :name="symbol || 'arrows'" /></slot></div><BrandFooter /></div></template>
