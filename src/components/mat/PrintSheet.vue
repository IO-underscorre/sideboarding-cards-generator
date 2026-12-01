<script setup lang="ts">
import { computed, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useExport } from '@/composables/useExport'
import { CARDS_PER_SHEET } from '@/render/geometry'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'

const { t } = useTranslation()
const store = useDecksStore()
const { busy, downloadPdf } = useExport()
const heading = useId()

const count = computed(() => store.deck.matchups.length)
const summary = computed(() =>
  count.value
    ? `${t('sheet.cards', count.value)} · ${t('sheet.sheets', Math.ceil(count.value / CARDS_PER_SHEET))}`
    : '',
)
</script>

<template>
  <!-- A region of its own: on phones it sits after the editor, outside the mat. -->
  <section class="sheet" :aria-labelledby="heading">
    <div class="sheet-head">
      <h2 :id="heading">{{ t('sheet.title') }}</h2>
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
    <!-- aria-disabled while the PDF is prepared, so the button keeps the focus that pressed it. -->
    <button
      type="button"
      class="btn primary"
      :aria-disabled="!count || busy"
      @click="downloadPdf(store.deck)"
    >
      {{ busy ? t('sheet.preparing') : t('sheet.downloadPdf') }}
    </button>
    <p class="hint">{{ t('sheet.hint', { n: CARDS_PER_SHEET }) }}</p>
  </section>
</template>

<style scoped>
.sheet {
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
  font-size: 14px;
  color: var(--mute);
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
  border-color: var(--accent);
}

/* High contrast would frame every card alike: only the card on show keeps a frame. */
@media (forced-colors: active) {
  .thumbs button {
    border-color: Canvas;
  }
  .thumbs button[aria-current='true'] {
    border-color: Highlight;
  }
}
</style>
