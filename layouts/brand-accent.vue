<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
</script>
<template><div class="slidev-layout brand-slide brand-accent"><div class="accent-main"><BrandHeader /><main class="brand-body"><slot /></main></div><aside class="accent-band"><slot name="accent" /></aside><BrandFooter /></div></template>
