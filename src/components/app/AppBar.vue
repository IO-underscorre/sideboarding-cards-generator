<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import { useUndo } from '@/composables/useUndo'
import { useDecksStore } from '@/stores/decks'
import AboutDialog from './AboutDialog.vue'
import SettingsDialog from './SettingsDialog.vue'

/**
 * The site bar, the first of the three levels: the app's name, undo (which takes back any
 * change, in any deck), and then, set apart, About & privacy and the settings. Saving needs no
 * mention while it works; the deck bar warns when it doesn't.
 */
const { t } = useTranslation()
const store = useDecksStore()
const { undo } = useUndo()
const about = ref<InstanceType<typeof AboutDialog> | null>(null)
const settings = ref<InstanceType<typeof SettingsDialog> | null>(null)
</script>

<template>
  <header class="app-bar">
    <h1>
      <span class="long">{{ t('app.title') }}</span>
      <span class="short" aria-hidden="true">{{ t('app.shortTitle') }}</span>
    </h1>
    <!-- aria-disabled, not disabled: undoing the last change must not throw the focus away. -->
    <button
      type="button"
      class="btn quiet"
      :aria-disabled="!store.canUndo"
      aria-keyshortcuts="Control+Z Meta+Z"
      :title="t('app.undo')"
      @click="undo"
    >
      <Icon name="undo" /><span class="label">{{ t('app.undo') }}</span>
    </button>
    <!-- Editing on one side, the site's own pages on the other. -->
    <span class="divider" aria-hidden="true"></span>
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

.divider {
  flex: none;
  width: 1px;
  height: 24px;
  margin-inline: 4px;
  background: var(--line-strong);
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
/* The narrowest phones: a smaller name, so that even the short one isn't cut off. */
@media (max-width: 400px) {
  h1 {
    font-size: 17px;
  }
}
/* Down to 320 px, smaller still: with the WCAG text spacing (1.4.12) the short name takes 152 px
   at 17 px, and below 345 px the site bar leaves it less. */
@media (max-width: 344px) {
  h1 {
    font-size: 14px;
  }
}
/* Phones: undo as an icon too; its name is still read out. */
@media (max-width: 600px) {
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
