<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandSymbol from '../components/BrandSymbol.vue'
withDefaults(defineProps<{ arrows?: boolean; symbol?: string | false }>(), { symbol: undefined })
</script>
<template><div class="slidev-layout brand-slide brand-content brand-split"><BrandHeader /><main class="brand-columns"><div class="brand-column"><slot /><div v-if="$slots.symbol || (symbol !== false && (symbol || arrows))" class="split-symbol"><slot name="symbol"><BrandSymbol :name="symbol || 'arrows'" /></slot></div></div><div class="brand-column brand-column-right"><slot name="right" /></div></main><BrandFooter /></div></template>
