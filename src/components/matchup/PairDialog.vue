<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import InfoPanel from '@/components/ui/InfoPanel.vue'
import InfoToggle from '@/components/ui/InfoToggle.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import { announce } from '@/composables/useAnnouncer'
import type { PairLayout } from '@/domain/types'
import { useDecksStore, type SecondFace } from '@/stores/decks'

/**
 * Gives a matchup's card a second face: asks the kind of card (double-faced or split) and what
 * goes on the second face (a copy of the matchup, an empty matchup or another single matchup of
 * the deck), and adds it. Double-faced and a copy come first and are chosen at the start: they
 * are what on the play and on the draw need, with room for everything.
 */
const { t } = useTranslation()
const store = useDecksStore()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
/** The radios of the kinds of card; the checked one takes the focus on opening. */
const layoutInputs = ref<HTMLInputElement[]>([])
/** The kinds of card, double-faced first: it has room for everything. */
const LAYOUTS: readonly PairLayout[] = ['dfc', 'split']
const ids = {
  layoutGroup: useId(),
  layoutHints: { dfc: useId(), split: useId() },
  layoutInfo: useId(),
  group: useId(),
  copyHint: useId(),
  select: useId(),
}

/** The matchup whose card gets a second face; '' while the dialog is closed. */
const frontId = ref('')
/** How the two faces share the card. */
const layout = ref<PairLayout>('dfc')
/** Whether the explanation of the kinds of card, behind the "i", is shown. */
const info = ref(false)
/** What each kind of card means for printing it, for that explanation. */
const layoutInfo = computed(() =>
  LAYOUTS.map((l) => ({
    name: t(`matchup.pair.layouts.${l}`),
    text: t(`matchup.pair.layoutInfo.${l}`),
    current: l === layout.value,
  })),
)
/** What goes on the second face. */
const source = ref<SecondFace['kind']>('copy')
/** The other matchup, when `source` is 'existing'. */
const otherId = ref('')

/** The matchups that can go on the back: the deck's other single cards. */
const others = computed(() =>
  store.cards.flatMap((span) => {
    const m = store.deck.matchups[span.start]
    return span.size === 1 && m && m.id !== frontId.value ? [m] : []
  }),
)

function confirm(): void {
  const id = frontId.value
  const from: SecondFace =
    source.value === 'existing' ? { kind: 'existing', id: otherId.value } : { kind: source.value }
  // Closing first gives the focus back to the button that opened the dialog; the matchup
  // section then moves it to the tab of the new face, which replaces that button's editor.
  dialog.value?.close()
  store.addSecondFace(id, layout.value, from)
  announce(t('matchup.pair.added'))
}

defineExpose({
  /**
   * Shows the dialog for the matchup `id`, on its first choice. `returnFocusTo` takes the
   * focus on closing when what opened the dialog can't, see AppDialog.
   */
  open: async (id: string, returnFocusTo?: { focus(): void }) => {
    frontId.value = id
    layout.value = 'dfc'
    info.value = false
    source.value = 'copy'
    otherId.value = others.value[0]?.id ?? ''
    dialog.value?.open(returnFocusTo)
    await nextTick()
    layoutInputs.value.find((input) => input.value === layout.value)?.focus()
  },
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('matchup.pair.title')" @close="frontId = ''">
    <p class="intro">{{ t('matchup.pair.intro') }}</p>
    <fieldset class="choices has-info">
      <legend class="field-label">{{ t('matchup.pair.layout') }}</legend>
      <!-- Outside the legend, so that it doesn't add to the group's name. -->
      <InfoToggle
        v-model="info"
        :label="t('app.info', { field: t('matchup.pair.layout') })"
        :controls="ids.layoutInfo"
      />
      <InfoPanel :id="ids.layoutInfo" :open="info" :choices="layoutInfo" class="whole" />
      <template v-for="l in LAYOUTS" :key="l">
        <label class="choice">
          <input
            ref="layoutInputs"
            v-model="layout"
            type="radio"
            :value="l"
            :name="ids.layoutGroup"
            :aria-describedby="ids.layoutHints[l]"
          />
          <span>{{ t(`matchup.pair.layouts.${l}`) }}</span>
        </label>
        <p :id="ids.layoutHints[l]" class="hint nested">
          {{ t(`matchup.pair.layoutHints.${l}`) }}
        </p>
      </template>
    </fieldset>

    <fieldset class="choices">
      <legend class="field-label">{{ t('matchup.pair.source') }}</legend>
      <label class="choice">
        <input
          v-model="source"
          type="radio"
          value="copy"
          :name="ids.group"
          :aria-describedby="ids.copyHint"
        />
        <span>{{ t('matchup.pair.copy') }}</span>
      </label>
      <!-- Outside the label, so that it describes the choice without adding to its name. -->
      <p :id="ids.copyHint" class="hint nested">{{ t('matchup.pair.copyHint') }}</p>
      <label class="choice">
        <input v-model="source" type="radio" value="empty" :name="ids.group" />
        <span>{{ t('matchup.pair.empty') }}</span>
      </label>
      <!-- Only when the deck has another single card to put on the back. -->
      <template v-if="others.length">
        <label class="choice">
          <input v-model="source" type="radio" value="existing" :name="ids.group" />
          <span>{{ t('matchup.pair.existing') }}</span>
        </label>
        <div class="field other">
          <label class="field-label" :for="ids.select">{{
            t('matchup.pair.existingSelect')
          }}</label>
          <SelectBox>
            <select :id="ids.select" v-model="otherId" :disabled="source !== 'existing'">
              <option v-for="m in others" :key="m.id" :value="m.id">
                {{ m.name || t('matchup.untitled') }}
              </option>
            </select>
          </SelectBox>
        </div>
      </template>
    </fieldset>

    <!-- Esc and the Close button in the header cancel. -->
    <template #footer>
      <button type="button" class="btn primary" @click="confirm">
        {{ t('matchup.pair.confirm') }}
      </button>
    </template>
  </AppDialog>
</template>

<style scoped>
.intro {
  margin: 0 0 16px;
}

.choices {
  display: grid;
  gap: 4px;
  margin: 0 0 16px;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}
legend {
  padding: 0;
  margin-bottom: 4px;
}
/*
  A group with an "i" after its legend. A floated legend is laid out as any other child (it still
  names the group), so the "i" can sit beside it, and every other child takes a row of its own.
*/
.choices.has-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
.has-info legend {
  float: inline-start;
  margin-bottom: 0;
}
.has-info > :not(legend, .info) {
  flex: 0 0 100%;
}
/* The hints, set in by their margin, take the rest of the row and no more. */
.has-info > .nested {
  flex-basis: calc(100% - 36px);
}
.has-info > .whole {
  margin-block: 8px 4px;
}

/* A choice: the radio, then its text and hint, the whole row a target. */
.choice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-height: var(--tap);
  padding: 10px 0;
  cursor: pointer;
}
.choice input {
  flex: none;
  width: 24px;
  height: 24px;
  margin: 0;
  accent-color: var(--accent);
}
.choice > span {
  padding-top: 1px;
}

/* A choice's hint and the select of the other matchup, in line with the choices' text. */
.nested {
  margin: -8px 0 6px 36px;
}
.other {
  margin: 0 0 0 36px;
}
</style>
