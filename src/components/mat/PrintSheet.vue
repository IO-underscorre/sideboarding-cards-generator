<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useCardLabels } from '@/composables/useCardLabels'
import { useToast } from '@/composables/useToast'
import { renderDeckPdf } from '@/render/export'
import { saveFile, slugify } from '@/services/download'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'

const CARDS_PER_SHEET = 9

const { t } = useTranslation()
const store = useDecksStore()
const labels = useCardLabels()
const { show } = useToast()

const busy = ref(false)
const count = computed(() => store.deck.matchups.length)
const summary = computed(() =>
  count.value
    ? `${t('sheet.cards', count.value)} · ${t('sheet.sheets', Math.ceil(count.value / CARDS_PER_SHEET))}`
    : '',
)

async function downloadPdf(): Promise<void> {
  if (!count.value || busy.value) return
  busy.value = true
  try {
    const blob = await renderDeckPdf(store.deck, labels.value)
    saveFile(`${slugify(store.deck.name, 'deck')}-sideboard.pdf`, blob)
  } catch {
    show(t('toast.pdfFailed'))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="sheet">
    <div class="sheet-head">
      <h2>{{ t('sheet.title') }}</h2>
      <span>{{ summary }}</span>
    </div>
    <div class="thumbs">
      <button
        v-for="(m, i) in store.deck.matchups"
        :key="m.id"
        type="button"
        :aria-current="m.id === store.matchup?.id"
        :aria-label="t('sheet.thumb', { index: i + 1, name: m.name || t('sheet.untitled') })"
        @click="store.selectMatchup(m.id)"
      >
        <CardCanvas :deck="store.deck" :matchup="m" />
      </button>
    </div>
    <button type="button" class="btn primary" :disabled="!count || busy" @click="downloadPdf">
      {{ busy ? t('sheet.preparing') : t('sheet.downloadPdf') }}
    </button>
    <p class="hint">{{ t('sheet.hint') }}</p>
  </div>
</template>

<style scoped>
.sheet {
  border-top: 1px solid var(--dark-rule);
  padding-top: 16px;
  display: grid;
  gap: 12px;
}

.sheet-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
}
.sheet-head h2 {
  font: 600 18px/1.2 var(--font-title);
  margin: 0;
}
.sheet-head span {
  font-size: 13px;
  color: var(--dark-mute);
}

.thumbs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
  gap: 8px;
}
.thumbs button {
  padding: 3px;
  border: 2px solid transparent;
  border-radius: 8px;
  background: none;
  cursor: pointer;
}
.thumbs button[aria-current='true'] {
  border-color: var(--dark-accent);
}
</style>
