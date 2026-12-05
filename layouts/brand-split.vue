<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandSymbol from '../components/BrandSymbol.vue'
const props = withDefaults(defineProps<{
  arrows?: boolean; symbol?: string | false; leftWidth?: string; align?: 'start' | 'center' | 'end'
}>(), { symbol: undefined, leftWidth: 'minmax(0, 1fr)', align: 'center' })
</script>
<template>
  <div class="slidev-layout brand-slide brand-content brand-split">
    <BrandHeader />
    <main class="brand-columns" :style="{ gridTemplateColumns: leftWidth + ' minmax(0, 1fr)' }">
      <div class="brand-column">
        <slot />
        <div v-if="$slots.symbol || (symbol !== false && (symbol || arrows))" class="split-symbol">
          <slot name="symbol"><BrandSymbol :name="symbol || 'arrows'" /></slot>
        </div>
      </div>
      <div
          class="brand-column brand-column-right"
          :style="{ justifyContent: align === 'start' ? 'flex-start' : align === 'end' ? 'flex-end' : 'center' }"
      >
        <slot name="right" />
      </div>
    </main>
    <div v-if="$slots.full" class="brand-full"><slot name="full" /></div>
    <BrandFooter />
  </div>
</template>