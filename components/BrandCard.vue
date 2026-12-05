<script setup lang="ts">
import { computed, useAttrs } from 'vue'

defineOptions({ inheritAttrs: false })

type BrandColor = 'orange' | 'graphite' | 'dark' | 'gray' | 'white' | 'muted'

const THEME_COLORS = new Set<string>(['orange', 'graphite', 'dark', 'gray', 'white', 'muted'])

const props = withDefaults(defineProps<{
  color?: BrandColor
  textColor?: BrandColor
  outline?: boolean | BrandColor
}>(), {
  color: undefined,
  textColor: undefined,
  outline: false,
})

const attrs = useAttrs()

function normalize(value?: unknown) {
  if (typeof value !== 'string' || !THEME_COLORS.has(value)) return undefined
  return value === 'dark' ? 'graphite' : value
}

const outlineColor = computed(() => {
  const fromProp = normalize(props.outline)
  if (fromProp) return fromProp
  for (const key of Object.keys(attrs)) {
    if (key.startsWith('outline.')) {
      const mod = normalize(key.slice('outline.'.length))
      if (mod) return mod
    }
  }
  return undefined
})

const hasOutline = computed(() =>
    props.outline === true || props.outline === '' || outlineColor.value !== undefined || 'outline' in attrs,
)

const hasBgClass = computed(() =>
    typeof attrs.class === 'string' && /\bbrand-(orange|graphite|dark|gray|white|muted)\b/.test(attrs.class),
)

const isTransparentOutline = computed(() =>
    hasOutline.value && (outlineColor.value === undefined || (!normalize(props.color) && !hasBgClass.value)),
)

const passThroughAttrs = computed(() => {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(attrs)) {
    if (!k.startsWith('outline.')) out[k] = v
  }
  return out
})

const classes = computed(() => {
  const bg = normalize(props.color)
  const fg = normalize(props.textColor)
  const border = outlineColor.value

  return [
    'brand-card',
    hasOutline.value && 'brand-bordered',
    isTransparentOutline.value && 'brand-outline',
    bg && `brand-${bg}`,
    fg && `brand-text-${fg}`,
    border && `brand-border-${border}`,
  ]
})
</script>

<template>
  <div v-bind="passThroughAttrs" :class="classes">
    <slot />
  </div>
</template>