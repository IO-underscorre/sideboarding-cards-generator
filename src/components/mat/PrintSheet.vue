<script setup lang="ts">
import { computed, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import SelectBox from '@/components/ui/SelectBox.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useExport } from '@/composables/useExport'
import { sideOf } from '@/domain/pairs'
import { GUIDES, PAPER_NAMES, maxCards, sheetLayout, type Paper } from '@/render/paper'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'

const { t } = useTranslation()
const store = useDecksStore()
const { busy, sheet, choosePaper, downloadPdf } = useExport()
const heading = useId()
const paperId = useId()
const cardsId = useId()
const guidesId = useId()
const indexHint = useId()

const count = computed(() => store.deck.matchups.length)
/** Whether the PDF starts with the index card: only when there are matchups to list. */
const withIndex = computed(() => sheet.index && count.value > 0)
/** Cards in the PDF, the index card included. */
const printed = computed(() => count.value + (withIndex.value ? 1 : 0))
/** The most cards the chosen paper holds: the choices of cards per sheet go up to it. */
const max = computed(() => maxCards(sheet.paper))
const perSheet = computed(() => Math.min(sheet.cards ?? max.value, max.value))
/** Whether the paper leaves room for guides; a page as big as the card has none, and one card. */
const hasMargins = computed(() => sheetLayout(sheet.paper).guides)
const summary = computed(() =>
  printed.value
    ? `${t('sheet.cards', printed.value)} · ${t('sheet.sheets', Math.ceil(printed.value / perSheet.value))}`
    : '',
)
/** How to print what was chosen: only guides drawn on the page can be cut along. */
const hint = computed(() => {
  if (!hasMargins.value) return t('sheet.hintCard')
  return sheet.guides === 'none' ? t('sheet.hintNoGuides') : t('sheet.hint')
})

/** The name of the thumbnail of the matchup at `index`: its card's number, and side if any. */
function thumbLabel(name: string, index: number): string {
  const n = store.numbers[index]
  const params = { index: n?.position ?? index + 1, name: name || t('sheet.untitled') }
  return n?.face
    ? t('sheet.thumbFace', { ...params, side: t(`mat.sides.${sideOf(n.face)}`) })
    : t('sheet.thumb', params)
}

function onPaperChange(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if ((PAPER_NAMES as string[]).includes(value)) choosePaper(value as Paper)
}

/** Choosing every card the paper holds keeps "all of them" for the next paper too. */
function onCardsChange(event: Event): void {
  const n = Number((event.target as HTMLSelectElement).value)
  sheet.cards = n >= max.value ? null : n
}
</script>

<template>
  <!-- A region of its own: on phones it sits after the editor, outside the mat. -->
  <section class="sheet" :aria-labelledby="heading">
    <div class="sheet-head">
      <h2 :id="heading">{{ t('sheet.title') }}</h2>
      <span>{{ summary }}</span>
    </div>
    <div class="thumbs">
      <!-- The index card is no matchup to select: an image, first as in the PDF. -->
      <div v-if="withIndex" class="thumb">
        <CardCanvas :deck="store.deck" :matchup="null" index :label="t('sheet.index')" />
      </div>
      <button
        v-for="(m, i) in store.deck.matchups"
        :key="m.id"
        type="button"
        :aria-current="m.id === store.matchup?.id"
        :aria-label="thumbLabel(m.name, i)"
        @click="store.selectMatchup(m.id)"
      >
        <CardCanvas :deck="store.deck" :matchup="m" />
      </button>
    </div>
    <!-- The PDF's settings, right before the button that makes it. -->
    <div class="print">
      <div class="option paper">
        <label class="field-label" :for="paperId">{{ t('sheet.paper') }}</label>
        <SelectBox>
          <select :id="paperId" :value="sheet.paper" @change="onPaperChange">
            <option v-for="p in PAPER_NAMES" :key="p" :value="p">
              {{ t(`sheet.papers.${p}`) }}
            </option>
          </select>
        </SelectBox>
      </div>
      <!-- A page as big as the card holds one card and has no margins for guides. -->
      <template v-if="hasMargins">
        <div class="option cards">
          <label class="field-label" :for="cardsId">{{ t('sheet.perSheet') }}</label>
          <SelectBox>
            <select :id="cardsId" :value="perSheet" @change="onCardsChange">
              <option v-for="n in max" :key="n" :value="n">{{ n }}</option>
            </select>
          </SelectBox>
        </div>
        <div class="option guides">
          <label class="field-label" :for="guidesId">{{ t('sheet.guides') }}</label>
          <SelectBox>
            <select :id="guidesId" v-model="sheet.guides">
              <option v-for="g in GUIDES" :key="g" :value="g">
                {{ t(`sheet.guideKinds.${g}`) }}
              </option>
            </select>
          </SelectBox>
        </div>
      </template>
      <div class="option index">
        <ToggleSwitch v-model="sheet.index" :label="t('sheet.index')" :describedby="indexHint" />
        <p :id="indexHint" class="hint">{{ t('sheet.indexHint') }}</p>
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
    </div>
    <p class="hint">{{ hint }}</p>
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
.thumbs button,
.thumbs .thumb {
  padding: 3px;
  border: 2px solid transparent;
  border-radius: 8px;
  background: none;
}
.thumbs button {
  cursor: pointer;
}
.thumbs button[aria-current='true'] {
  border-color: var(--accent);
}

/*
  The paper on a line of its own, then cards per sheet and guides side by side (one over the
  other when narrow), then the button as wide as them all.
*/
.print {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 10px;
  max-width: 34rem;
  margin-top: 4px;
}
.option {
  display: grid;
  align-content: start;
  gap: 6px;
}
.paper,
.index,
.print .btn {
  flex: 1 1 100%;
}
/* The switch, only as wide as its text, then what it adds to the PDF. */
.index {
  justify-items: start;
  gap: 4px;
}
.cards {
  flex: 1 1 7rem;
}
.guides {
  flex: 2 1 11rem;
}

/* High contrast would frame every card alike: only the card on show keeps a frame. */
@media (forced-colors: active) {
  .thumbs button,
  .thumbs .thumb {
    border-color: Canvas;
  }
  .thumbs button[aria-current='true'] {
    border-color: Highlight;
  }
}
</style>
