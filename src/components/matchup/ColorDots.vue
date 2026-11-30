<script setup lang="ts">
import { PIP_COLORS } from '@/domain/colors'
import type { Color } from '@/domain/types'

defineProps<{
  /** Drawn as small dots, in the given order. */
  colors: readonly Color[]
}>()
</script>

<template>
  <i v-for="c in colors" :key="c" class="dot" :style="{ background: PIP_COLORS[c].fill }" />
</template>

<style scoped>
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  /* The text colour of the pill: dark on a light pill, light on the selected one. */
  box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 45%, transparent);
}
</style>
