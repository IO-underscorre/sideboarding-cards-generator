<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import MenuButton from '@/components/ui/MenuButton.vue'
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

function onDeckChange(event: Event): void {
  store.selectDeck((event.target as HTMLSelectElement).value)
}

/** A new deck opens in the editor, its name selected, ready for its name and list. */
function createDeck(): void {
  store.createDeck()
  void editor.value?.open(true)
}

function deleteDeck(): void {
  editor.value?.close()
  const name = store.deleteDeck()
  show(t('toast.deckDeleted', { name: name || t('deck.untitled') }), { undoable: true })
}
</script>

<template>
  <div class="deck-bar">
    <div class="bar">
      <label class="deck-label" for="deck-select">{{ t('deck.select') }}</label>
      <select id="deck-select" :value="store.deck.id" @change="onDeckChange">
        <option v-for="d in store.decks" :key="d.id" :value="d.id">
          {{ d.name || t('deck.untitled') }}
        </option>
      </select>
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
    <p v-if="store.isSample" class="note">{{ t('deck.sample') }}</p>
    <DeckDialog ref="editor" @delete="deleteDeck" />
  </div>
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
select {
  width: auto;
  flex: 0 1 300px;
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

/* Phones: the select takes the room left by the icon-only buttons; the list summary goes. */
@media (max-width: 600px) {
  .summary {
    display: none;
  }
  select {
    flex: 1;
  }
  .deck-label,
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
</style>
