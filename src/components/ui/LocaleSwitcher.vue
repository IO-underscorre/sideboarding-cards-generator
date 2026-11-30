<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'
import { setLocale } from '@/i18n'
import { SUPPORTED_LOCALES, isSupportedLocale } from '@/i18n/locales'
import SelectBox from './SelectBox.vue'

const { t, locale } = useTranslation()
/** Hidden while the app has a single language. */
const hasChoice = SUPPORTED_LOCALES.length > 1

async function onChange(event: Event): Promise<void> {
  const code = (event.target as HTMLSelectElement).value
  if (isSupportedLocale(code)) await setLocale(code)
}
</script>

<template>
  <label v-if="hasChoice" class="field">
    <span class="field-label">{{ t('settings.language') }}</span>
    <SelectBox>
      <select :value="locale" @change="onChange">
        <option v-for="l in SUPPORTED_LOCALES" :key="l.code" :value="l.code" :lang="l.code">
          {{ l.name }}
        </option>
      </select>
    </SelectBox>
  </label>
</template>
