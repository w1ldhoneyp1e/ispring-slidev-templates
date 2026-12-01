<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
withDefaults(defineProps<{ dark?: boolean }>(), { dark: false })
</script>
<template>
  <div class="slidev-layout brand-slide brand-content brand-media" :class="{ 'brand-dark': dark }">
    <BrandHeader :dark="dark" />
    <main class="brand-media-main">
      <div v-if="$slots.default || $slots.lead" class="brand-media-intro" :class="{ 'brand-media-intro-split': $slots.lead }">
        <div><slot /></div>
        <div v-if="$slots.lead"><slot name="lead" /></div>
      </div>
      <div class="brand-media-stage"><slot name="media" /></div>
    </main>
    <BrandFooter />
  </div>
</template>
