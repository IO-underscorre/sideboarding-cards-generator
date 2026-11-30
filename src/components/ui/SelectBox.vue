<script setup lang="ts">
import Icon from './Icon.vue'

/**
 * Frames a native <select> with the app's chevron, which turns over and goes gold while the
 * list is open. The select keeps its own value, events and label; it is styled in base.css,
 * which keeps room for the chevron on its right.
 *
 * ```vue
 * <SelectBox><select v-model="…">…</select></SelectBox>
 * ```
 */
defineSlots<{
  /** The <select>. */
  default: () => unknown
}>()
</script>

<template>
  <span class="select-box">
    <slot />
    <Icon name="expand_more" class="chevron" />
  </span>
</template>

<style scoped>
.select-box {
  position: relative;
  display: inline-flex;
  align-items: center;
}

/* Over the select, at its right edge; clicks go through to the select. */
.chevron {
  position: absolute;
  right: 11px;
  font-size: 18px;
  color: var(--mute);
  pointer-events: none;
  transition:
    rotate 0.2s,
    color 0.15s;
}
.select-box:hover .chevron {
  color: var(--ink);
}
/* A rule of its own: browsers without :open drop only this one. */
.select-box:has(select:open) .chevron {
  rotate: 180deg;
  color: var(--accent);
}
</style>
