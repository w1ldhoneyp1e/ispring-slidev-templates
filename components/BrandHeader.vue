<script setup lang="ts">
import darkLogo from '../assets/brand/logo-dark.svg'
import lightLogo from '../assets/brand/logo-light.svg'
withDefaults(defineProps<{ dark?: boolean; year?: string | number; showYear?: boolean }>(), { dark: false, year: new Date().getFullYear(), showYear: true })
</script>
<template>
  <header class="brand-header">
    <img :src="dark ? lightLogo : darkLogo" alt="Институт iSpring" class="brand-logo" />
    <span v-if="showYear" class="brand-year">{{ year }}</span>
  </header>
</template>
