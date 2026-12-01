<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import { useDecksStore } from '@/stores/decks'
import AboutDialog from './AboutDialog.vue'
import SettingsDialog from './SettingsDialog.vue'

/**
 * The site bar, the first of the three levels: the app's name, whether the work is saved, undo
 * (which takes back any change, in any deck), About & privacy and the settings.
 */
const { t } = useTranslation()
const store = useDecksStore()
const about = ref<InstanceType<typeof AboutDialog> | null>(null)
const settings = ref<InstanceType<typeof SettingsDialog> | null>(null)

const status = computed(() => {
  if (store.isSample) return t('app.status.sample')
  return store.saveStatus === 'error' ? t('app.status.error') : t('app.status.saved')
})
</script>

<template>
  <header class="app-bar">
    <h1>
      <span class="long">{{ t('app.title') }}</span>
      <span class="short" aria-hidden="true">{{ t('app.shortTitle') }}</span>
    </h1>
    <span class="status" role="status">{{ status }}</span>
    <button
      type="button"
      class="btn quiet"
      :disabled="!store.canUndo"
      :title="t('app.undo')"
      @click="store.undo()"
    >
      <Icon name="undo" /><span class="label">{{ t('app.undo') }}</span>
    </button>
    <button
      type="button"
      class="btn quiet icon-only"
      :aria-label="t('app.about')"
      :title="t('app.about')"
      @click="about?.open()"
    >
      <Icon name="info" />
    </button>
    <button
      type="button"
      class="btn quiet icon-only"
      :aria-label="t('app.settings')"
      :title="t('app.settings')"
      @click="settings?.open()"
    >
      <Icon name="settings" />
    </button>
    <AboutDialog ref="about" />
    <SettingsDialog ref="settings" />
  </header>
</template>

<style scoped>
.app-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 56px;
  padding: 6px clamp(10px, 2vw, 20px) 6px clamp(16px, 3vw, 32px);
  background: var(--chrome);
  border-bottom: 1px solid var(--line);
}

h1 {
  flex: 1;
  margin: 0;
  font: 700 20px/1.1 var(--font-title);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.short {
  display: none;
}

.status {
  margin-right: 6px;
  font-size: 13px;
  color: var(--mute);
}

/* Narrower windows: the short name, rather than the full one cut off with an ellipsis. */
@media (max-width: 760px) {
  .long {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .short {
    display: inline;
  }
}
/* Phones: undo as an icon too; the status is still read out. */
@media (max-width: 600px) {
  .status,
  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .btn:has(.label) {
    width: var(--tap);
    padding: 0;
  }
}
</style>
