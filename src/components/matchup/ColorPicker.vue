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

button {
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  border: 2px solid transparent;
  background: var(--pip);
  color: var(--pip-ink);
  font-weight: 700;
  cursor: pointer;
  opacity: 0.3;
  /* A ring that shows the black and white pips on either theme. */
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 35%, transparent);
}
button[aria-pressed='true'] {
  opacity: 1;
  border-color: var(--ink);
}
</style>
