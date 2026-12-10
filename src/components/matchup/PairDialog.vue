<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import { announce } from '@/composables/useAnnouncer'
import { useDecksStore, type SecondFace } from '@/stores/decks'

/**
 * Makes a matchup's card double-faced: asks what goes on the back (a copy of the matchup, an
 * empty matchup or another single matchup of the deck) and adds it. A copy comes first and is
 * chosen at the start: it is what on the play and on the draw need.
 */
const { t } = useTranslation()
const store = useDecksStore()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
const firstChoice = ref<HTMLInputElement | null>(null)
const ids = { group: useId(), copyHint: useId(), select: useId() }

/** The matchup whose card gets the back face; '' while the dialog is closed. */
const frontId = ref('')
/** What goes on the back. */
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
  store.addSecondFace(id, 'dfc', from)
  announce(t('matchup.pair.added'))
}

defineExpose({
  /**
   * Shows the dialog for the matchup `id`, on its first choice. `returnFocusTo` takes the
   * focus on closing when what opened the dialog can't, see AppDialog.
   */
  open: async (id: string, returnFocusTo?: { focus(): void }) => {
    frontId.value = id
    source.value = 'copy'
    otherId.value = others.value[0]?.id ?? ''
    dialog.value?.open(returnFocusTo)
    await nextTick()
    firstChoice.value?.focus()
  },
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('matchup.pair.title')" @close="frontId = ''">
    <p class="intro">{{ t('matchup.pair.intro') }}</p>
    <fieldset class="choices">
      <legend class="field-label">{{ t('matchup.pair.source') }}</legend>
      <label class="choice">
        <input
          ref="firstChoice"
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
  margin: 0;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}
legend {
  padding: 0;
  margin-bottom: 4px;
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
