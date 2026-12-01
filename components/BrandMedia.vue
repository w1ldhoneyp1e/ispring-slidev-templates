<script setup lang="ts">
withDefaults(defineProps<{ src?: string; alt?: string; fit?: 'cover' | 'contain'; label?: string }>(), { fit: 'cover', label: 'Фото' })
</script>

<template>
  <div class="brand-media-frame">
    <slot>
      <img v-if="src" :src="src" :alt="alt || ''" :style="{ objectFit: fit }" />
      <span v-else class="brand-media-label">{{ label }}</span>
    </slot>
  </div>
</template>
