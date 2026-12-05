<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
</script>
<template>
  <div class="slidev-layout brand-slide brand-content brand-gallery">
    <BrandHeader />
    <main class="brand-gallery-main">
      <div v-if="$slots.default" class="brand-gallery-heading"><slot /></div>
      <div class="brand-gallery-grid">
        <div class="brand-gallery-cell"><slot name="one" /></div>
        <div class="brand-gallery-cell"><slot name="two" /></div>
        <div class="brand-gallery-cell brand-gallery-large"><slot name="large" /></div>
        <div class="brand-gallery-cell"><slot name="three" /></div>
        <div class="brand-gallery-cell"><slot name="four" /></div>
      </div>
      <div v-if="$slots.full" class="brand-full"><slot name="full" /></div>
    </main>
    <BrandFooter />
  </div>
</template>