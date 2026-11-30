<script setup lang="ts">
import { useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { THEMES, useTheme, type Theme } from '@/composables/useTheme'
import Icon from './Icon.vue'
import type { IconName } from './icons'

/** The icon of each choice. */
const ICON: Record<Theme, IconName> = { auto: 'contrast', light: 'light_mode', dark: 'dark_mode' }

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
      <Icon :name="ICON[option]" />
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
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--field);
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
  color: var(--mute);
  font-size: 16px;
  cursor: pointer;
}
label:hover {
  color: var(--ink);
}
label:has(:checked) {
  background: var(--accent-soft);
  color: var(--accent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 45%, transparent);
}
label:has(:focus-visible) {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
