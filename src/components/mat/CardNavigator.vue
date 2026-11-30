<script setup lang="ts">
import { computed } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useExport } from '@/composables/useExport'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'

const { t } = useTranslation()
const store = useDecksStore()
const { downloadPng } = useExport()

const count = computed(() => store.deck.matchups.length)
const position = computed(() =>
  t('mat.position', { current: count.value ? store.matchupPosition + 1 : 0, total: count.value }),
)

function onDownload(): void {
  if (store.matchup) void downloadPng(store.deck, store.matchup)
}
</script>

<template>
  <div class="nav">
    <button
      type="button"
      class="btn icon-only"
      :disabled="count < 2"
      :aria-label="t('mat.previous')"
      @click="store.step(-1)"
    >
      <Icon name="chevron_left" />
    </button>
    <span class="position">{{ position }}</span>
    <button
      type="button"
      class="btn icon-only"
      :disabled="count < 2"
      :aria-label="t('mat.next')"
      @click="store.step(1)"
    >
      <Icon name="chevron_right" />
    </button>
    <button type="button" class="btn" :disabled="!count" @click="onDownload">
      {{ t('mat.downloadPng') }}
    </button>
  </div>
</template>

<style scoped>
.nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.position {
  min-width: 4.5em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
