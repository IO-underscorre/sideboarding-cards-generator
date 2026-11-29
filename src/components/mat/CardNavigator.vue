<script setup lang="ts">
import { computed } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useCardLabels } from '@/composables/useCardLabels'
import { useToast } from '@/composables/useToast'
import { renderCardPng } from '@/render/export'
import { saveFile, slugify } from '@/services/download'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const labels = useCardLabels()
const { show } = useToast()

const count = computed(() => store.deck.matchups.length)
const position = computed(() =>
  t('mat.position', { current: count.value ? store.matchupPosition + 1 : 0, total: count.value }),
)

async function downloadPng(): Promise<void> {
  const matchup = store.matchup
  if (!matchup) return
  try {
    const blob = await renderCardPng(store.deck, matchup, labels.value)
    saveFile(`${slugify(store.deck.name, 'deck')}-vs-${slugify(matchup.name)}.png`, blob)
  } catch {
    show(t('toast.pngFailed'))
  }
}
</script>

<template>
  <div class="nav">
    <button
      type="button"
      class="btn icon"
      :disabled="count < 2"
      :aria-label="t('mat.previous')"
      @click="store.step(-1)"
    >
      ‹
    </button>
    <span class="position">{{ position }}</span>
    <button
      type="button"
      class="btn icon"
      :disabled="count < 2"
      :aria-label="t('mat.next')"
      @click="store.step(1)"
    >
      ›
    </button>
    <button type="button" class="btn" :disabled="!count" @click="downloadPng">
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
