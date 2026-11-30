<script setup lang="ts">
import { useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { THEMES, useTheme } from '@/composables/useTheme'

const { t } = useTranslation()
const { theme, setTheme } = useTheme()
const group = useId()
</script>

<template>
  <fieldset class="themes">
    <legend class="sr-only">{{ t('theme.label') }}</legend>
    <label v-for="option in THEMES" :key="option" :title="t(`theme.${option}`)">
      <input
        type="radio"
        class="sr-only"
        :name="group"
        :value="option"
        :checked="theme === option"
        @change="setTheme(option)"
      />
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <template v-if="option === 'auto'">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
        </template>
        <template v-else-if="option === 'light'">
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
          />
        </template>
        <path v-else d="M20 13.5A8 8 0 1 1 10.5 4a6.3 6.3 0 0 0 9.5 9.5z" />
      </svg>
      <span class="sr-only">{{ t(`theme.${option}`) }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.themes {
  display: inline-flex;
  gap: 2px;
  margin: 0;
  padding: 2px;
  border: 1px solid var(--dark-control-line);
  border-radius: var(--radius);
  background: var(--dark-control);
  min-inline-size: 0;
}

label {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  /* The whole control is one touch target high. */
  height: calc(var(--tap) - 6px);
  border-radius: calc(var(--radius) - 3px);
  color: var(--dark-mute);
  cursor: pointer;
}
label:hover {
  color: var(--dark-ink);
}
label:has(:checked) {
  background: var(--dark-accent);
  color: var(--dark-on-accent);
}
label:has(:focus-visible) {
  outline: 2px solid var(--dark-accent);
  outline-offset: 2px;
}

svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
