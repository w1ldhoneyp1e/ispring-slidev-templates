<script setup lang="ts">
import { computed } from 'vue'

type BrandColor = 'orange' | 'graphite' | 'dark' | 'gray' | 'white' | 'muted'

const THEME_COLORS = new Set<string>(['orange', 'graphite', 'dark', 'gray', 'white', 'muted'])

const props = defineProps<{
  color?: BrandColor
  textColor?: BrandColor
  borderColor?: BrandColor
  accent?: BrandColor
}>()

function normalize(value?: string) {
  if (!value || !THEME_COLORS.has(value)) return undefined
  return value === 'dark' ? 'graphite' : value
}

const classes = computed(() => {
  const bg = normalize(props.color)
  const fg = normalize(props.textColor)
  const border = normalize(props.borderColor ?? props.accent)
  return [
    'brand-callout',
    bg && `brand-${bg}`,
    fg && `brand-text-${fg}`,
    border && `brand-accent-${border}`,
  ]
})
</script>

<template>
  <aside :class="classes">
    <slot />
  </aside>
</template>