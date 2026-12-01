<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'
import { PIP_COLORS } from '@/domain/colors'
import { COLORS, type Color } from '@/domain/types'

defineProps<{
  /** The colours shown as pressed. */
  colors: readonly Color[]
}>()
const emit = defineEmits<{
  /** A colour was pressed: the parent adds or removes it. */
  toggle: [color: Color]
}>()

const { t } = useTranslation()
</script>

<template>
  <div class="colors" role="group">
    <button
      v-for="c in COLORS"
      :key="c"
      type="button"
      :aria-pressed="colors.includes(c)"
      :aria-label="t(`matchup.colorNames.${c}`)"
      :style="{ '--pip': PIP_COLORS[c].fill, '--pip-ink': PIP_COLORS[c].ink }"
      @click="emit('toggle', c)"
    >
      {{ c }}
    </button>
  </div>
</template>

<style scoped>
.colors {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* Off: a faint tint of the colour with its letter in the text colour, readable on either theme. */
button {
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  border: 1px solid var(--line-strong);
  background: color-mix(in srgb, var(--pip) 18%, var(--control));
  color: var(--ink);
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s,
    scale 0.1s;
}
button:hover {
  border-color: var(--line-hover);
}
button:active {
  scale: 0.94;
}
/* On: the full mana colour, with a ring that also outlines the white and black pips. */
button[aria-pressed='true'] {
  background: var(--pip);
  color: var(--pip-ink);
  border-color: transparent;
  box-shadow:
    0 0 0 2px var(--bg),
    0 0 0 4px var(--ink);
}

/* High contrast drops the colours and the ring: pressed colours take the system's selection. */
@media (forced-colors: active) {
  button[aria-pressed='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
}
</style>
