<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'
import { useInstallPrompt } from '@/composables/useInstallPrompt'

const { t } = useTranslation()
const { canInstall, install } = useInstallPrompt()
</script>

<template>
  <button v-if="canInstall" type="button" class="btn" @click="install">
    {{ t('app.install') }}
  </button>
</template>
