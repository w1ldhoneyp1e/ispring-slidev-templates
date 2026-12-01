<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandSymbol from '../components/BrandSymbol.vue'
withDefaults(defineProps<{ number?: string | number; symbol?: string | false }>(), { symbol: undefined })
</script>
<template><div class="slidev-layout brand-slide brand-section"><BrandHeader dark /><main><slot /></main><div v-if="$slots.symbol || symbol !== false" class="section-symbol"><slot name="symbol"><BrandSymbol :name="symbol || 'arrows'" /></slot></div><span v-if="number !== undefined" class="section-number">{{ number }}</span><BrandFooter /></div></template>
