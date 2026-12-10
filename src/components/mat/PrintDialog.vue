<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import InfoToggle from '@/components/ui/InfoToggle.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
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
 * Choices that don't apply aren't shown: the backs of double-faced cards for a deck with none,
 * cards per sheet and guides for a page as big as the card.
 */
const { t } = useTranslation()
const store = useDecksStore()
const { sheet, choosePaper } = useExport()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
/** The preview draws only while the dialog is open: closed, it would redraw for nothing. */
const isOpen = ref(false)
const ids = {
  what: useId(),
  how: useId(),
  indexHint: useId(),
  backs: useId(),
  backsHint: useId(),
  backsInfo: useId(),
  offset: useId(),
  offsetHint: useId(),
  paper: useId(),
  paperHint: useId(),
  cards: useId(),
  cardsHint: useId(),
  guides: useId(),
  guidesHint: useId(),
  guidesInfo: useId(),
}
/** Which explanations behind an "i" are shown. */
const info = ref({ backs: false, guides: false })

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
            <ToggleSwitch
              v-model="sheet.index"
              :label="t('sheet.index')"
              :describedby="ids.indexHint"
            />
            <p :id="ids.indexHint" class="hint">{{ t('sheet.indexHint') }}</p>
          </div>

          <!-- Only for a deck with double-faced cards. -->
          <template v-if="hasBacks">
            <div class="field">
              <div class="field-head">
                <label class="field-label" :for="ids.backs">{{ t('sheet.backs') }}</label>
                <InfoToggle
                  v-model="info.backs"
                  :label="t('sheet.info', { field: t('sheet.backs') })"
                  :controls="ids.backsInfo"
                />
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
              <dl v-show="info.backs" :id="ids.backsInfo" class="info">
                <template v-for="b in backChoices" :key="b">
                  <dt>{{ t(`sheet.backKinds.${b}`) }}</dt>
                  <dd>{{ t(`sheet.backHints.${b}`) }}</dd>
                </template>
              </dl>
            </div>

            <!-- Only for backs on the other side of the sheet: the printer may not line them up. -->
            <fieldset
              v-if="backs === 'duplex'"
              class="field offset"
              :aria-describedby="ids.offsetHint"
            >
              <legend class="field-label">{{ t('sheet.offset') }}</legend>
              <p :id="ids.offsetHint" class="hint">{{ t('sheet.offsetHint') }}</p>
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
            </fieldset>
          </template>
        </section>

        <section :aria-labelledby="ids.how">
          <h3 :id="ids.how">{{ t('sheet.how') }}</h3>
          <div class="field">
            <label class="field-label" :for="ids.paper">{{ t('sheet.paper') }}</label>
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

          <!-- A page as big as the card holds one card and has no margins for guides. -->
          <template v-if="hasMargins">
            <div class="field">
              <label class="field-label" :for="ids.cards">{{ t('sheet.perSheet') }}</label>
              <SelectBox>
                <select
                  :id="ids.cards"
                  :value="perSheet"
                  :aria-describedby="ids.cardsHint"
                  @change="onCards"
                >
                  <option v-for="n in max" :key="n" :value="n">{{ n }}</option>
                </select>
              </SelectBox>
              <p :id="ids.cardsHint" class="hint">{{ t('sheet.perSheetHint') }}</p>
            </div>

            <div class="field">
              <div class="field-head">
                <label class="field-label" :for="ids.guides">{{ t('sheet.guides') }}</label>
                <InfoToggle
                  v-model="info.guides"
                  :label="t('sheet.info', { field: t('sheet.guides') })"
                  :controls="ids.guidesInfo"
                />
              </div>
              <SelectBox>
                <select
                  :id="ids.guides"
                  :value="sheet.guides"
                  :aria-describedby="ids.guidesHint"
                  @change="onGuides"
                >
                  <option v-for="g in GUIDES" :key="g" :value="g">
                    {{ t(`sheet.guideKinds.${g}`) }}
                  </option>
                </select>
              </SelectBox>
              <p :id="ids.guidesHint" class="hint">{{ t(`sheet.guideHints.${sheet.guides}`) }}</p>
              <dl v-show="info.guides" :id="ids.guidesInfo" class="info">
                <template v-for="g in GUIDES" :key="g">
                  <dt>{{ t(`sheet.guideKinds.${g}`) }}</dt>
                  <dd>{{ t(`sheet.guideHints.${g}`) }}</dd>
                </template>
              </dl>
            </div>
          </template>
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
section + section {
  margin-top: 8px;
}

.field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

/* What every choice of a select does, shown by its "i", under its hint. */
.info {
  display: grid;
  gap: 4px;
  margin: 4px 0 0;
  padding: 10px 12px;
  border-left: 3px solid var(--accent);
  background: var(--accent-soft);
  border-radius: 0 var(--radius) var(--radius) 0;
}
.info dt {
  font-weight: 600;
}
.info dd {
  margin: 0 0 6px;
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
