<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import mark from '../assets/brand/cover-mark.svg'
defineProps<{ author?: string; year?: string | number }>()
</script>
<template>
  <div class="slidev-layout brand-slide brand-cover">
    <div class="cover-main"><BrandHeader dark :year="year" :show-year="false" /><main><slot /></main></div>
    <div class="cover-footer"><slot name="footer">{{ author || '' }}</slot></div>
    <img :src="mark" alt="" aria-hidden="true" class="cover-mark" />
  </div>
</template>
