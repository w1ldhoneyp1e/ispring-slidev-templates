<script setup lang="ts">
defineProps<{ value: string | number; label?: string }>()
</script>
<template>
  <div class="brand-metric"><span class="brand-metric-value">{{ value }}</span><span v-if="label" class="brand-metric-label">{{ label }}</span><slot /></div>
</template>
