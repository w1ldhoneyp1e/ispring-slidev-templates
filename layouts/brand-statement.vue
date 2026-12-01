<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
</script>
<template>
  <div class="slidev-layout brand-slide brand-content brand-statement">
    <BrandHeader orange />
    <main><div><slot /></div></main>
    <BrandFooter />
  </div>
</template>
