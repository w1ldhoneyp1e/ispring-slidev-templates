<script setup lang="ts">
import BrandHeader from '../components/BrandHeader.vue'
import BrandFooter from '../components/BrandFooter.vue'
</script>
<template>
  <div class="slidev-layout brand-slide brand-bands">
    <div class="brand-bands-header"><BrandHeader /></div>
    <main class="brand-bands-main">
      <section class="brand-band brand-band-dark">
        <div><slot /></div><div><slot name="top-right" /></div>
      </section>
      <section class="brand-band brand-band-orange">
        <div><slot name="bottom-left" /></div><div><slot name="bottom-right" /></div>
      </section>
    </main>
    <BrandFooter />
  </div>
</template>
