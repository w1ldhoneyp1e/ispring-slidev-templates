<script setup lang="ts">
import { computed } from 'vue'
import { configs, useSlideContext } from '@slidev/client'

const { $frontmatter, $page } = useSlideContext()
const label = computed(() => $frontmatter.footerTitle ?? configs.themeConfig?.footerTitle ?? '')
const number = computed(() => $frontmatter.slideNumber ?? configs.themeConfig?.slideNumber ?? false)
const hasLabel = computed(() => label.value !== false && label.value !== '')
const hasNumber = computed(() => number.value !== false && number.value !== '')
</script>

<template>
  <footer v-if="hasLabel || hasNumber" class="brand-footer">
    <span class="brand-footer-title">{{ hasLabel ? label : '' }}</span>
    <span v-if="hasNumber" class="brand-page-number">{{ number === true ? $page : number }}</span>
  </footer>
</template>
