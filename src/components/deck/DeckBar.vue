<script setup lang="ts">
import { ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import MenuButton from '@/components/ui/MenuButton.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import { useExport } from '@/composables/useExport'
import { useListSummary } from '@/composables/useListSummary'
import { useToast } from '@/composables/useToast'
import { useDecksStore } from '@/stores/decks'
import DeckDialog from './DeckDialog.vue'

/**
 * The deck bar, the second of the three levels: which deck is in use, and what can be done to
 * it as a whole. Everything under it (the matchups, the card, the print sheet) is of this deck.
 */
const { t } = useTranslation()
const store = useDecksStore()
const { show } = useToast()
const { copyGuide } = useExport()
const summary = useListSummary()
const editor = ref<InstanceType<typeof DeckDialog> | null>(null)
const select = ref<HTMLSelectElement | null>(null)
const selectId = useId()
const sampleNoteId = useId()
/** How the site works, in the sample's note: the deck, its matchups, the printed cards. */
const SAMPLE_STEPS = ['deck', 'plan', 'print'] as const

function onDeckChange(event: Event): void {
  store.selectDeck((event.target as HTMLSelectElement).value)
}

/**
 * A new deck opens in the editor, its name selected, ready for its name and list. Once the
 * editor closes, the focus goes to the deck selector, which shows the name just given (the menu
 * entry or the sample's note that opened the editor is gone by then).
 */
function createDeck(): void {
  store.createDeck()
  void editor.value?.open(true, select.value ?? undefined)
}

function deleteDeck(): void {
  editor.value?.close()
  const name = store.deleteDeck()
  show(t('toast.deckDeleted', { name: name || t('deck.untitled') }), { undoable: true })
}
</script>

<template>
  <section class="deck-bar" :aria-label="t('deck.region')">
    <div class="bar">
      <label class="deck-label" :for="selectId">{{ t('deck.select') }}</label>
      <SelectBox class="deck-select">
        <select :id="selectId" ref="select" :value="store.deck.id" @change="onDeckChange">
          <option v-for="d in store.decks" :key="d.id" :value="d.id">
            {{ d.name || t('deck.untitled') }}
          </option>
        </select>
      </SelectBox>
      <span class="summary">{{ summary }}</span>
      <div class="actions">
        <button type="button" class="btn" :title="t('deck.edit')" @click="editor?.open()">
          <Icon name="edit" /><span class="label">{{ t('deck.edit') }}</span>
        </button>
        <MenuButton :label="t('deck.more')">
          <button type="button" class="menu-item" @click="createDeck">
            <Icon name="add" />{{ t('deck.actions.create') }}
          </button>
          <button type="button" class="menu-item" @click="copyGuide(store.deck)">
            <Icon name="content_copy" />{{ t('deck.actions.copyGuide') }}
          </button>
          <button type="button" class="menu-item danger" @click="deleteDeck">
            <Icon name="delete" />{{ t('deck.actions.delete') }}
          </button>
        </MenuButton>
      </div>
    </div>
    <!--
      The way out of the sample, next to what says so: the same action as in the menu. The note
      describes the button, so that whoever reaches it with Tab hears that it replaces the sample.
      The steps after it are how the site works, for whoever comes for the first time.
    -->
    <div v-if="store.isSample" class="note sample">
      <div class="sample-text">
        <p :id="sampleNoteId">{{ t('deck.sample') }}</p>
        <ol class="steps">
          <li v-for="step in SAMPLE_STEPS" :key="step">{{ t(`deck.sampleSteps.${step}`) }}</li>
        </ol>
      </div>
      <button
        type="button"
        class="btn primary"
        :aria-describedby="sampleNoteId"
        @click="createDeck"
      >
        <Icon name="add" />{{ t('deck.actions.create') }}
      </button>
    </div>
    <!--
      Saving needs no word while it works; when it fails, the work is at risk. The alert is always
      in the page, empty until then, so that screen readers read the warning out when it comes.
    -->
    <div role="alert">
      <p v-if="store.saveStatus === 'error'" class="note warn">
        <Icon name="warning" />
        <span>{{ t('deck.saveError') }}</span>
      </p>
    </div>
    <DeckDialog ref="editor" @delete="deleteDeck" />
  </section>
</template>

<style scoped>
.deck-bar {
  padding: 10px clamp(16px, 3vw, 32px);
  background: var(--bg);
  border-bottom: 1px solid var(--line);
}

.bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.deck-label {
  font: 700 15px/1 var(--font-title);
  color: var(--mute);
}
/*
  As wide as the deck's name, so the chevron sits right after it; a long name is cut short
  before the buttons are pushed off.
*/
.deck-select {
  flex: 0 1 auto;
  max-width: 360px;
}
select {
  field-sizing: content;
  font-weight: 600;
}
.summary {
  font-size: 14px;
  color: var(--mute);
  white-space: nowrap;
}
.actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.note {
  margin: 10px 0 2px;
  padding: 10px 14px;
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  border-radius: var(--radius);
  background: var(--accent-soft);
  font-size: 15px;
}
/* The button sits after the text and goes under it when the line is too short for both. */
.note.sample {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
}
.sample-text {
  flex: 1 1 28ch;
}
.sample-text p {
  margin: 0;
}
/*
  Side by side when there is room for each, one under the other on phones. Each step is
  centred on its row, its number too: a step on two lines doesn't leave the others at the top.
*/
.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(26ch, 100%), 1fr));
  align-items: center;
  gap: 8px 32px;
  margin: 10px 0 0;
  padding: 0;
  counter-reset: step;
  font-size: 14px;
}
/*
  The number, larger than the text, in a column of its own so the lines of a step stay aligned.
  A flex item has no marker, so the list keeps its default list-style (Safari reads a list
  styled `list-style: none` as plain text).
*/
.steps li {
  display: flex;
  align-items: center;
  gap: 8px;
  counter-increment: step;
}
.steps li::before {
  content: counter(step) '.';
  flex: none;
  min-width: 1.1em;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}
.note.warn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border-color: color-mix(in srgb, var(--warn) 40%, transparent);
  background: var(--warn-soft);
}
.note.warn .icon {
  margin-top: 1px;
  color: var(--warn);
}

/*
  Narrower windows: "Edit deck" keeps only its pencil (its name is still read out and shown
  on hover) well before the bar runs out of room, so the deck's name and list come first.
*/
@media (max-width: 760px) {
  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .btn:has(.label) {
    width: var(--tap);
    padding: 0;
  }
}
/* Phones: only the deck and the buttons; the select's label is still read out. */
@media (max-width: 600px) {
  .summary {
    display: none;
  }
  .deck-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
}
</style>
