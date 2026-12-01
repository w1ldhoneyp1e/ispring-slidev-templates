<script setup lang="ts">
import { computed } from 'vue'
import { configs, useSlideContext } from '@slidev/client'
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
import BrandSymbol from '../components/BrandSymbol.vue'
const props = withDefaults(defineProps<{ author?: string; symbol?: string | false }>(), { symbol: undefined })
const { $frontmatter } = useSlideContext()
const author = computed(() => props.author ?? $frontmatter.author ?? configs.author ?? '')
</script>
<template>
  <div class="slidev-layout brand-slide brand-cover">
    <div class="cover-main"><BrandHeader dark /><main><slot /></main></div>
    <div class="cover-footer"><slot name="footer">{{ author || '' }}</slot></div>
    <div v-if="$slots.symbol || symbol" class="cover-symbol"><slot name="symbol"><BrandSymbol v-if="symbol" :name="symbol" /></slot></div>
    <BrandFooter />
  </div>
</template>
