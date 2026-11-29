<script setup lang="ts">
import { PIP_COLORS } from '@/domain/colors'
import type { Color } from '@/domain/types'

defineProps<{ colors: readonly Color[] }>()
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
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35);
}
</style>
