<script setup lang="ts">
import { useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { THEMES, useTheme, type Theme } from '@/composables/useTheme'
import Icon from './Icon.vue'
import type { IconName } from './icons'

/** The icon of each choice: the sun, the moon, and both for following the system. */
const ICON: Record<Theme, IconName> = { auto: 'routine', light: 'light_mode', dark: 'dark_mode' }

const { t } = useTranslation()
const { theme, setTheme } = useTheme()
const group = useId()
const hint = useId()
</script>

<template>
  <fieldset class="themes" :aria-describedby="hint">
    <legend class="field-label">{{ t('theme.label') }}</legend>
    <p :id="hint" class="hint">{{ t('theme.hint') }}</p>
    <div class="options">
      <label v-for="option in THEMES" :key="option">
        <input
          type="radio"
          class="sr-only"
          :name="group"
          :value="option"
          :checked="theme === option"
          @change="setTheme(option)"
        />
        <Icon :name="ICON[option]" />
        <span>{{ t(`theme.${option}`) }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.themes {
  margin: 0;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}
/* Label, hint and choices as in any field: 6px apart. */
legend {
  padding: 0;
  margin-bottom: 6px;
}
.hint {
  margin-bottom: 6px;
}

.options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

label {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 12px 6px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--control);
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
}
label .icon {
  font-size: 20px;
  color: var(--mute);
}
label:hover {
  background: var(--control-hover);
  border-color: var(--line-hover);
}
label:has(:checked) {
  background: var(--accent-soft);
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
}
label:has(:checked) .icon {
  color: var(--accent);
}
label:has(:focus-visible) {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* High contrast drops the gold and the inner ring: the chosen theme takes the system's selection. */
@media (forced-colors: active) {
  label:has(:checked) {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
  label:has(:checked) .icon {
    color: HighlightText;
  }
}
</style>
