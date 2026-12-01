<script setup lang="ts">
import { computed } from 'vue'
import { configs, useSlideContext } from '@slidev/client'
import darkLogo from '../assets/brand/logo-dark.svg'
import lightLogo from '../assets/brand/logo-light.svg'
import orangeLogo from '../assets/brand/logo-orange.svg'

const props = withDefaults(defineProps<{ dark?: boolean; orange?: boolean; year?: string | number | false; showYear?: boolean }>(), { showYear: undefined, year: undefined })
const { $frontmatter } = useSlideContext()
const year = computed(() => props.year ?? $frontmatter.year ?? configs.themeConfig?.year ?? new Date().getFullYear())
const visible = computed(() => (props.showYear ?? $frontmatter.showYear ?? configs.themeConfig?.showYear ?? true) && year.value !== false && year.value !== '')
</script>

<template>
  <header class="brand-header">
    <img :src="orange ? orangeLogo : dark ? lightLogo : darkLogo" alt="Институт iSpring" class="brand-logo" />
    <span v-if="visible" class="brand-year">{{ year }}</span>
  </header>
</template>
