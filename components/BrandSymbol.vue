<script setup lang="ts">
import { computed } from 'vue'
import arrows from '../assets/brand/arrows.svg'

const icons = import.meta.glob('../assets/brand/symbols/*.svg', { eager: true, import: 'default', query: '?url' }) as Record<string, string>
const ratios: Record<string, string> = {
  forward: '1064.696 / 450.415', arrows: '435 / 200', arrow: '1',
  canoe: '100 / 50.4', tipi: '74.4 / 100', bird: '100 / 74.8', campfire: '100 / 92.2',
  computer: '63.6 / 100', guitar: '100 / 82.7', globe: '73.5 / 100', flag: '64.1 / 100',
  target: '100 / 58.8', heart: '69.8 / 100', faith: '1', growth: '58.4 / 100',
}
const props = withDefaults(defineProps<{
  name?: string
  size?: number | string
  color?: string
  label?: string
}>(), { name: 'arrow', color: 'var(--brand-orange)' })
// Keep the previous public name working for existing presentations.
const name = computed(() => props.name === 'cover-mark' ? 'forward' : props.name)
const source = computed(() => name.value === 'arrows' ? arrows : icons[`../assets/brand/symbols/${name.value}.svg`])
const style = computed(() => ({
  '--brand-symbol-image': source.value ? `url("${source.value}")` : 'none',
  '--brand-symbol-ratio': ratios[name.value] ?? '1',
  '--brand-symbol-color': props.color,
  width: typeof props.size === 'number' ? `${props.size}px` : props.size,
}))
</script>

<template>
  <span v-if="source" class="brand-symbol" :style="style" :role="label ? 'img' : undefined"
    :aria-label="label" :aria-hidden="label ? undefined : 'true'" />
</template>
