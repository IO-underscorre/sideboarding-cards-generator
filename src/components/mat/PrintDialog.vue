<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import InfoTip from '@/components/ui/InfoTip.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import { useExport } from '@/composables/useExport'
import {
  GUIDES,
  PAPER_NAMES,
  foldLayout,
  maxCards,
  sheetLayout,
  type Guides,
  type Paper,
} from '@/render/paper'
import { BACKS, MAX_OFFSET, clampOffset, effectiveBacks, type Backs } from '@/render/sheet'
import { useDecksStore } from '@/stores/decks'
import SheetPreview from './SheetPreview.vue'

/**
 * Print options: what the PDF holds and how it is laid out, beside a preview of its pages.
 * Every choice applies as it is made and is remembered in this browser; "Done" only closes.
 * The backs of double-faced cards are shown only for a deck with some. Cards per sheet and
 * guides stay in their place on a page as big as the card, disabled, with a hint saying why, so
 * the fields under the paper don't move when it changes.
 */
const { t } = useTranslation()
const store = useDecksStore()
const { sheet, choosePaper } = useExport()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
/** The preview draws only while the dialog is open: closed, it would redraw for nothing. */
const isOpen = ref(false)
const ids = {
  what: useId(),
  index: useId(),
  indexHint: useId(),
  how: useId(),
  backs: useId(),
  backsHint: useId(),
  offsetHint: useId(),
  paper: useId(),
  paperHint: useId(),
  cards: useId(),
  cardsHint: useId(),
  guides: useId(),
  guidesHint: useId(),
}

/** The choices of the index card, off first: a PDF starts without one. */
const INDEX_CHOICES = ['off', 'on'] as const
/** The index card as the select shows it. */
const index = computed(() => (sheet.index ? 'on' : 'off'))

const hasBacks = computed(() => store.cards.some((span) => span.layout === 'dfc'))
/** Where the backs go on this paper: never folded on a page as big as the card. */
const backs = computed(() => effectiveBacks(sheet.backs, sheet.paper))
const backChoices = computed(() =>
  BACKS.filter((b) => b !== 'fold' || foldLayout(sheet.paper) !== null),
)
/** The most cards the chosen paper holds: the choices of cards per sheet go up to it. */
const max = computed(() => maxCards(sheet.paper))
const perSheet = computed(() => Math.min(sheet.cards ?? max.value, max.value))
/** Whether the paper leaves room for guides; a page as big as the card has none, and one card. */
const hasMargins = computed(() => sheetLayout(sheet.paper).guides)
/** The guides the PDF draws: none without margins, the choice kept for the next paper. */
const guides = computed<Guides>(() => (hasMargins.value ? sheet.guides : 'none'))

/** What the choices of each select do, for the explanations behind their "i". */
const indexInfo = computed(() =>
  INDEX_CHOICES.map((c) => ({
    name: t(`sheet.indexKinds.${c}`),
    text: t(`sheet.indexHints.${c}`),
    current: c === index.value,
  })),
)
const backInfo = computed(() =>
  backChoices.value.map((b) => ({
    name: t(`sheet.backKinds.${b}`),
    text: t(`sheet.backHints.${b}`),
    current: b === backs.value,
  })),
)
const paperInfo = computed(() =>
  PAPER_NAMES.map((p) => ({
    name: t(`sheet.papers.${p}`),
    text: p === 'card' ? t('sheet.hintCard') : t('sheet.paperFits', maxCards(p)),
    current: p === sheet.paper,
  })),
)
const guideInfo = computed(() =>
  GUIDES.map((g) => ({
    name: t(`sheet.guideKinds.${g}`),
    text: t(`sheet.guideHints.${g}`),
    current: g === guides.value,
  })),
)

function onIndex(event: Event): void {
  sheet.index = (event.target as HTMLSelectElement).value === 'on'
}

function onPaper(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if ((PAPER_NAMES as string[]).includes(value)) choosePaper(value as Paper)
}

/** Choosing every card the paper holds keeps "all of them" for the next paper too. */
function onCards(event: Event): void {
  const n = Number((event.target as HTMLSelectElement).value)
  sheet.cards = n >= max.value ? null : n
}

function onGuides(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if ((GUIDES as readonly string[]).includes(value)) sheet.guides = value as Guides
}

function onBacks(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if ((BACKS as readonly string[]).includes(value)) sheet.backs = value as Backs
}

/** A number typed in an offset field, kept within its limits once the field is left. */
function onOffset(axis: 'x' | 'y', event: Event): void {
  const input = event.target as HTMLInputElement
  sheet.offset[axis] = clampOffset(input.value)
  input.value = String(sheet.offset[axis])
}

defineExpose({
  /**
   * Shows the dialog; the focus goes to its first field. `returnFocusTo` takes the focus on
   * closing when what opened it is gone (the print sheet moved while the dialog was open).
   */
  open: (returnFocusTo?: { focus(): void }) => {
    isOpen.value = true
    dialog.value?.open(returnFocusTo)
  },
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('sheet.options')" wide @close="isOpen = false">
    <div class="layout">
      <div class="choices">
        <section :aria-labelledby="ids.what">
          <h3 :id="ids.what">{{ t('sheet.what') }}</h3>
          <div class="field">
            <div class="label-info">
              <label class="field-label" :for="ids.index">{{ t('sheet.index') }}</label>
              <InfoTip :label="t('app.info', { field: t('sheet.index') })" :choices="indexInfo" />
            </div>
            <SelectBox>
              <select
                :id="ids.index"
                :value="index"
                :aria-describedby="ids.indexHint"
                @change="onIndex"
              >
                <option v-for="c in INDEX_CHOICES" :key="c" :value="c">
                  {{ t(`sheet.indexKinds.${c}`) }}
                </option>
              </select>
            </SelectBox>
            <p :id="ids.indexHint" class="hint">{{ t(`sheet.indexHints.${index}`) }}</p>
          </div>

          <!-- Only for a deck with double-faced cards. -->
          <template v-if="hasBacks">
            <div class="field">
              <div class="label-info">
                <label class="field-label" :for="ids.backs">{{ t('sheet.backs') }}</label>
                <InfoTip :label="t('app.info', { field: t('sheet.backs') })" :choices="backInfo" />
              </div>
              <SelectBox>
                <select
                  :id="ids.backs"
                  :value="backs"
                  :aria-describedby="ids.backsHint"
                  @change="onBacks"
                >
                  <option v-for="b in backChoices" :key="b" :value="b">
                    {{ t(`sheet.backKinds.${b}`) }}
                  </option>
                </select>
              </SelectBox>
              <p :id="ids.backsHint" class="hint">{{ t(`sheet.backHints.${backs}`) }}</p>
            </div>

            <!-- Only for backs on the other side of the sheet: the printer may not line them up. -->
            <fieldset
              v-if="backs === 'duplex'"
              class="field offset"
              :aria-describedby="ids.offsetHint"
            >
              <legend class="field-label">{{ t('sheet.offset') }}</legend>
              <div class="pair">
                <label v-for="axis in ['x', 'y'] as const" :key="axis" class="field">
                  <span class="field-label">
                    {{ t(axis === 'x' ? 'sheet.offsetX' : 'sheet.offsetY') }}
                  </span>
                  <input
                    type="number"
                    inputmode="decimal"
                    step="0.5"
                    :min="-MAX_OFFSET"
                    :max="MAX_OFFSET"
                    :value="sheet.offset[axis]"
                    @change="onOffset(axis, $event)"
                  />
                </label>
              </div>
              <p :id="ids.offsetHint" class="hint">{{ t('sheet.offsetHint') }}</p>
            </fieldset>
          </template>
        </section>

        <section :aria-labelledby="ids.how">
          <h3 :id="ids.how">{{ t('sheet.how') }}</h3>
          <div class="field">
            <div class="label-info">
              <label class="field-label" :for="ids.paper">{{ t('sheet.paper') }}</label>
              <InfoTip :label="t('app.info', { field: t('sheet.paper') })" :choices="paperInfo" />
            </div>
            <SelectBox>
              <select
                :id="ids.paper"
                :value="sheet.paper"
                :aria-describedby="ids.paperHint"
                @change="onPaper"
              >
                <option v-for="p in PAPER_NAMES" :key="p" :value="p">
                  {{ t(`sheet.papers.${p}`) }}
                </option>
              </select>
            </SelectBox>
            <p :id="ids.paperHint" class="hint">{{ t('sheet.paperHint') }}</p>
          </div>

          <!--
            A page as big as the card holds one card and has no margins for guides: both fields
            are disabled then, and their hints say why.
          -->
          <div class="field">
            <label class="field-label" :for="ids.cards">{{ t('sheet.perSheet') }}</label>
            <SelectBox>
              <select
                :id="ids.cards"
                :value="perSheet"
                :disabled="!hasMargins"
                :aria-describedby="ids.cardsHint"
                @change="onCards"
              >
                <option v-for="n in max" :key="n" :value="n">{{ n }}</option>
              </select>
            </SelectBox>
            <p :id="ids.cardsHint" class="hint">
              {{ t(hasMargins ? 'sheet.perSheetHint' : 'sheet.perSheetCard') }}
            </p>
          </div>

          <div class="field">
            <div class="label-info">
              <label class="field-label" :for="ids.guides">{{ t('sheet.guides') }}</label>
              <InfoTip :label="t('app.info', { field: t('sheet.guides') })" :choices="guideInfo" />
            </div>
            <SelectBox>
              <select
                :id="ids.guides"
                :value="guides"
                :disabled="!hasMargins"
                :aria-describedby="ids.guidesHint"
                @change="onGuides"
              >
                <option v-for="g in GUIDES" :key="g" :value="g">
                  {{ t(`sheet.guideKinds.${g}`) }}
                </option>
              </select>
            </SelectBox>
            <p :id="ids.guidesHint" class="hint">
              {{ hasMargins ? t(`sheet.guideHints.${guides}`) : t('sheet.guidesCard') }}
            </p>
          </div>
        </section>
      </div>

      <SheetPreview v-if="isOpen" class="preview" />
    </div>

    <template #footer>
      <button type="button" class="btn primary" @click="dialog?.close()">
        {{ t('sheet.done') }}
      </button>
    </template>
  </AppDialog>
</template>

<style scoped>
/* The choices, then the preview: side by side when there is room, the preview first after. */
.layout {
  display: grid;
  gap: 24px;
}
@media (min-width: 760px) {
  .layout {
    grid-template-columns: minmax(0, 1fr) minmax(0, 18rem);
    align-items: start;
  }
  .preview {
    position: sticky;
    top: 0;
  }
}

h3 {
  margin: 0 0 12px;
  font: 600 18px/1.2 var(--font-title);
}
/*
  Each group set apart from the one before by more than its fields are from each other (the
  margin under the last field collapses into this one).
*/
section + section {
  margin-top: 28px;
}
/* The last field leaves the room under it to the dialog. */
section:last-child > :last-child {
  margin-bottom: 0;
}

.offset {
  padding: 0;
  border: 0;
  min-inline-size: 0;
}
.offset legend {
  padding: 0;
  margin-bottom: 6px;
}
.pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 12px;
  margin-top: 8px;
}
.pair .field {
  margin: 0;
}
</style>
