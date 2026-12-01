<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import Icon from '@/components/ui/Icon.vue'
import SelectBox from '@/components/ui/SelectBox.vue'
import { BORDERS, LIMITS, isBorder } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'
import DeckListInput from './DeckListInput.vue'

/**
 * Edits the selected deck: its name, the border of its cards and its list. These change rarely,
 * mostly right after creating a deck, so they open in a dialog instead of taking space above
 * the matchups. Every edit is saved as it is typed; "Done" only closes.
 */
const emit = defineEmits<{
  /** "Delete deck" was pressed: the parent deletes it and offers to undo. */
  delete: []
}>()

const { t } = useTranslation()
const store = useDecksStore()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
const nameInput = ref<HTMLInputElement | null>(null)

function onName(event: Event): void {
  store.updateDeck('name', (event.target as HTMLInputElement).value)
}

/** Enter in the name works like "Done", unless it confirms a word typed with an IME. */
function onEnter(event: KeyboardEvent): void {
  if (!event.isComposing) dialog.value?.close()
}

function onBorder(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isBorder(value)) store.updateDeck('border', value)
}

defineExpose({
  /**
   * Shows the dialog with the cursor in the name; `selectName` selects it too, ready to type
   * over, for a deck just created. `returnFocusTo` takes the focus on closing when what opened
   * the dialog can't, see AppDialog.
   */
  open: async (selectName = false, returnFocusTo?: { focus(): void }) => {
    dialog.value?.open(returnFocusTo)
    await nextTick()
    nameInput.value?.focus()
    if (selectName) nameInput.value?.select()
  },
  close: () => dialog.value?.close(),
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('deck.edit')">
    <div class="grid2">
      <label class="field">
        <span class="field-label">{{ t('deck.name') }}</span>
        <input
          ref="nameInput"
          type="text"
          autocomplete="off"
          autocapitalize="words"
          spellcheck="false"
          enterkeyhint="done"
          :maxlength="LIMITS.deckName"
          :value="store.deck.name"
          @input="onName"
          @keydown.enter="onEnter"
        />
      </label>
      <label class="field">
        <span class="field-label">{{ t('deck.border') }}</span>
        <SelectBox>
          <select :value="store.deck.border" @change="onBorder">
            <option v-for="border in BORDERS" :key="border" :value="border">
              {{ t(`deck.borders.${border}`) }}
            </option>
          </select>
        </SelectBox>
      </label>
    </div>
    <DeckListInput />

    <template #footer>
      <button type="button" class="btn danger" @click="emit('delete')">
        <Icon name="delete" />{{ t('deck.actions.delete') }}
      </button>
      <button type="button" class="btn primary" @click="dialog?.close()">
        {{ t('deck.done') }}
      </button>
    </template>
  </AppDialog>
</template>
