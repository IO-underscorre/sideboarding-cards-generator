<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useBackup } from '@/composables/useBackup'
import { useExport } from '@/composables/useExport'
import { useToast } from '@/composables/useToast'
import { useDecksStore } from '@/stores/decks'

const emit = defineEmits<{
  /** A new deck was added and selected: the editor opens its list and focuses its name. */
  created: []
}>()

const { t } = useTranslation()
const store = useDecksStore()
const { show } = useToast()
const { exportBackup, importBackup } = useBackup()
const { copyGuide } = useExport()
const fileInput = ref<HTMLInputElement | null>(null)

function createDeck(): void {
  store.createDeck()
  emit('created')
}

function onImport(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void importBackup(file)
}

function deleteDeck(): void {
  const name = store.deleteDeck()
  show(t('toast.deckDeleted', { name: name || t('deck.untitled') }), { undoable: true })
}
</script>
<template>
  <div class="row buttons">
    <button type="button" class="btn" @click="createDeck">{{ t('deck.actions.create') }}</button>
    <button type="button" class="btn" @click="copyGuide(store.deck)">
      {{ t('deck.actions.copyGuide') }}
    </button>
    <button type="button" class="btn" @click="exportBackup">{{ t('deck.actions.export') }}</button>
    <button type="button" class="btn" @click="fileInput?.click()">
      {{ t('deck.actions.import') }}
    </button>
    <button type="button" class="btn danger" @click="deleteDeck">
      {{ t('deck.actions.delete') }}
    </button>
    <input ref="fileInput" type="file" accept=".json,application/json" hidden @change="onImport" />
  </div>
</template>
