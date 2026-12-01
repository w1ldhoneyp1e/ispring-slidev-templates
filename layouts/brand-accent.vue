<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
defineProps<{ year?: string | number }>()
</script>
<template><div class="slidev-layout brand-slide brand-accent"><div class="accent-main"><BrandHeader :year="year" /><main class="brand-body"><slot /></main></div><aside class="accent-band"><slot name="accent" /></aside></div></template>
