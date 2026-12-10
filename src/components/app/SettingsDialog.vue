<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import Icon from '@/components/ui/Icon.vue'
import LocaleSwitcher from '@/components/ui/LocaleSwitcher.vue'
import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'
import { useBackup } from '@/composables/useBackup'
import { useInstallPrompt } from '@/composables/useInstallPrompt'

/**
 * The site settings: theme, language, installing the app, and the backup of every deck. They
 * apply to the whole site rather than to one deck, so they live behind the ⚙ in the site bar.
 */
const { t } = useTranslation()
const { exportBackup, importBackup } = useBackup()
const { canInstall, install } = useInstallPrompt()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

/** Closes the settings first, so the imported deck and the message about it are in view. */
function onImport(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  dialog.value?.close()
  void importBackup(file)
}

defineExpose({
  /** Shows the settings over the page. */
  open: () => dialog.value?.open(),
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('settings.title')">
    <section class="group">
      <ThemeSwitcher />
    </section>

    <section class="group">
      <LocaleSwitcher />
    </section>

    <section v-if="canInstall" class="group">
      <h3 class="field-label">{{ t('settings.app') }}</h3>
      <button type="button" class="btn" @click="install">{{ t('settings.install') }}</button>
      <p class="hint">{{ t('settings.installHint') }}</p>
    </section>

    <section class="group">
      <h3 class="field-label">{{ t('settings.data') }}</h3>
      <div class="row backup">
        <button type="button" class="btn" @click="exportBackup">
          <Icon name="download" />{{ t('settings.export') }}
        </button>
        <button type="button" class="btn" @click="fileInput?.click()">
          <Icon name="upload" />{{ t('settings.import') }}
        </button>
      </div>
      <p class="hint">{{ t('settings.dataHint') }}</p>
      <!-- Hidden, opened by "Import backup"; named after it all the same. -->
      <input
        ref="fileInput"
        type="file"
        accept=".json,application/json"
        hidden
        :aria-label="t('settings.import')"
        @change="onImport"
      />
    </section>
  </AppDialog>
</template>

<style scoped>
/* Label, controls and hint 6px apart, as in any field. */
.group {
  display: grid;
  gap: 6px;
  justify-items: start;
  padding: 18px 0;
  border-top: 1px solid var(--line);
}
.group:first-child {
  padding-top: 4px;
  border-top: 0;
}
/* Sections that render nothing (the language, with one language) leave no gap or rule. */
.group:empty {
  display: none;
}
.group > :deep(.field),
.group > :deep(.themes) {
  width: 100%;
  margin: 0;
}
h3 {
  margin: 0;
}
/*
  The two backup buttons share the width, and each takes a row of its own when their names don't
  fit side by side: never a name broken over two lines with its icon left apart.
*/
.backup {
  width: 100%;
}
.backup .btn {
  flex: 1 0 auto;
}
</style>
