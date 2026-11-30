<script setup lang="ts">
import { computed } from 'vue'
import { ICONS, type IconName } from './icons'

/**
 * A Material Symbols icon, 1.25em square, in the current text colour. It is decorative: the
 * button or link around it carries the text or the aria-label.
 */
const props = defineProps<{ name: IconName }>()

const icon = computed(() => ICONS[props.name])
</script>

<template>
  <svg class="icon" :viewBox="icon.viewBox" aria-hidden="true">
    <path v-for="(d, i) in icon.paths" :key="i" :d="d" />
  </svg>
</template>

<style scoped>
.icon {
  display: inline-block;
  flex: none;
  width: 1.25em;
  height: 1.25em;
  fill: currentColor;
  vertical-align: middle;
}
</style>
