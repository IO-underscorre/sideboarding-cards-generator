<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useExport } from '@/composables/useExport'
import { sideOfNumber } from '@/domain/pairs'
import { maxCards, sheetLayout } from '@/render/paper'
import { effectiveBacks, planSheet, printCards } from '@/render/sheet'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'

/**
 * The print sheet: a thumbnail of every card, the choices the PDF is made with in one line,
 * the button that opens Print options to change them, and the one that makes the PDF.
 */
const emit = defineEmits<{
  /**
   * Print options was asked for. The page holds its dialog, not the sheet: the sheet moves
   * when the screen gets narrower or wider, and would take an open dialog away with it.
   */
  options: []
}>()
const { t } = useTranslation()
const store = useDecksStore()
const { busy, sheet, downloadPdf } = useExport()
const heading = useId()
const optionsButton = ref<HTMLButtonElement | null>(null)

const count = computed(() => store.deck.matchups.length)
/** Whether the PDF starts with the index card: only when there are matchups to list. */
const withIndex = computed(() => sheet.index && count.value > 0)
const cards = computed(() => printCards(store.deck.matchups, withIndex.value))
const hasBacks = computed(() => cards.value.some((c) => c.back !== null))
/** Where the backs of double-faced cards go, if the deck has any. */
const backs = computed(() => (hasBacks.value ? effectiveBacks(sheet.backs, sheet.paper) : null))
/** Whether the paper leaves room for guides; a page as big as the card has none, and one card. */
const hasMargins = computed(() => sheetLayout(sheet.paper).guides)

/** "5 cards · 1 sheet": the cards to cut out, and the sheets of paper they take. */
const summary = computed(() => {
  if (!count.value) return ''
  // Backs next to their fronts are cards of their own; joined to or behind them, they are not.
  const apart = backs.value === 'beside' ? cards.value.filter((c) => c.back !== null).length : 0
  const sheets = planSheet(cards.value, sheet).filter((page) => !page.back).length
  return `${t('sheet.cards', cards.value.length + apart)} · ${t('sheet.sheets', sheets)}`
})

/** The choices in one line: "A4 (210 × 297 mm) · 9 per sheet · Crop marks · Index card". */
const choices = computed(() => {
  const parts = [t(`sheet.papers.${sheet.paper}`)]
  if (hasMargins.value) {
    const perSheet = Math.min(sheet.cards ?? maxCards(sheet.paper), maxCards(sheet.paper))
    parts.push(t('sheet.perSheetShort', { n: perSheet }), t(`sheet.guideKinds.${sheet.guides}`))
  }
  if (backs.value) parts.push(t(`sheet.backKinds.${backs.value}`))
  if (sheet.index) parts.push(t('sheet.index'))
  return parts.join(' · ')
})

/** How to print what was chosen: only guides drawn on the page can be cut along. */
const hint = computed(() => {
  if (!hasMargins.value) return t('sheet.hintCard')
  return sheet.guides === 'none' ? t('sheet.hintNoGuides') : t('sheet.hint')
})
/** For backs on the other side of the sheet: which edge to flip it on, as the pages lie. */
const duplexHint = computed(() => {
  if (backs.value !== 'duplex') return ''
  const { w, h } = sheetLayout(sheet.paper)
  return w > h ? t('sheet.hintDuplexShort') : t('sheet.hintDuplexLong')
})

/** The name of the thumbnail of the matchup at `index`: its card's number, and side if any. */
function thumbLabel(name: string, index: number): string {
  const n = store.numbers[index]
  const params = { index: n?.position ?? index + 1, name: name || t('sheet.untitled') }
  const side = sideOfNumber(n)
  return side
    ? t('sheet.thumbFace', { ...params, side: t(`mat.sides.${side}`) })
    : t('sheet.thumb', params)
}

defineExpose({
  /** Focuses the button that opens Print options, for the dialog to give the focus back to. */
  focusOptions: () => optionsButton.value?.focus(),
})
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
    <p class="choices">{{ choices }}</p>
    <!-- The PDF's choices, then the button that makes it. -->
    <div class="print">
      <button ref="optionsButton" type="button" class="btn" @click="emit('options')">
        {{ t('sheet.options') }}
      </button>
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
    <p v-if="duplexHint" class="hint">{{ duplexHint }}</p>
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

.choices {
  margin: 4px 0 0;
}

/* The two buttons side by side, Download PDF the wider; one over the other when narrow. */
.print {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  max-width: 34rem;
}
.print .btn {
  flex: 1 1 10rem;
}
.print .primary {
  flex-grow: 2;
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
