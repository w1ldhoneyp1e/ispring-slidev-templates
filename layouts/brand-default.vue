<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
defineProps<{ year?: string | number }>()
</script>
<template><div class="slidev-layout brand-slide brand-content"><BrandHeader :year="year" /><main class="brand-body"><slot /></main></div></template>
