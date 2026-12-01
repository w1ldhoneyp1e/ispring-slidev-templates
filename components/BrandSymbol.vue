<script setup lang="ts">
import { computed } from 'vue'
import arrows from '../assets/brand/arrows.svg'
import arrowsRaw from '../assets/brand/arrows.svg?raw'

const icons = import.meta.glob('../assets/brand/symbols/*.svg', { eager: true, import: 'default', query: '?url' }) as Record<string, string>
const svgSources = import.meta.glob('../assets/brand/symbols/*.svg', { eager: true, import: 'default', query: '?raw' }) as Record<string, string>
const props = withDefaults(defineProps<{
  name?: string
  size?: number | string
  color?: string
  label?: string
}>(), { name: 'arrow', color: 'var(--brand-orange)' })
// Keep the previous public name working for existing presentations.
const name = computed(() => props.name === 'cover-mark' ? 'forward' : props.name)
const source = computed(() => name.value === 'arrows' ? arrows : icons[`../assets/brand/symbols/${name.value}.svg`])
const ratio = computed(() => {
  const raw = name.value === 'arrows' ? arrowsRaw : svgSources[`../assets/brand/symbols/${name.value}.svg`]
  const box = raw?.match(/viewBox=["']([^"']+)["']/)?.[1].trim().split(/\s+/)
  return box?.length === 4 ? `${box[2]} / ${box[3]}` : '1'
})
const style = computed(() => ({
  '--brand-symbol-image': source.value ? `url("${source.value}")` : 'none',
  '--brand-symbol-ratio': ratio.value,
  '--brand-symbol-color': props.color,
  width: typeof props.size === 'number' ? `${props.size}px` : props.size,
}))
</script>

<template>
  <span v-if="source" class="brand-symbol" :style="style" :class="{ 'brand-symbol-original': color === 'original' }" :role="label ? 'img' : undefined"
    :aria-label="label" :aria-hidden="label ? undefined : 'true'" />
</template>
