<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useToast } from '@/composables/useToast'
import { createBackup, parseBackup } from '@/domain/backup'
import { buildGuideText } from '@/domain/guide'
import { getArt } from '@/services/arts'
import { saveFile } from '@/services/download'
import { useDecksStore } from '@/stores/decks'

const emit = defineEmits<{ created: [] }>()

const { t } = useTranslation()
const store = useDecksStore()
const { show } = useToast()
const fileInput = ref<HTMLInputElement | null>(null)

function createDeck(): void {
  store.createDeck()
  emit('created')
}

async function copyGuide(): Promise<void> {
  const text = buildGuideText(store.deck, {
    heading: (deck) => t('guide.heading', { deck }),
    versus: (opponent) => t('guide.versus', { opponent }),
    ins: t('guide.ins'),
    outs: t('guide.outs'),
    notes: t('guide.notes'),
  })
  try {
    await navigator.clipboard.writeText(text)
    show(t('toast.guideCopied'))
  } catch {
    show(t('toast.copyFailed'))
  }
}

function exportBackup(): void {
  const backup = createBackup(store.decks, getArt)
  const date = backup.exportedAt.slice(0, 10)
  saveFile(`sideboard-cards-backup-${date}.json`, JSON.stringify(backup, null, 1))
}

async function onImport(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const { decks, arts } = parseBackup(JSON.parse(await file.text()))
    store.importDecks(decks, arts)
    show(t('toast.imported', decks.length))
  } catch {
    show(t('toast.invalidBackup'))
  }
}

function deleteDeck(): void {
  const name = store.deleteDeck()
  show(t('toast.deckDeleted', { name: name || t('deck.untitled') }), { undoable: true })
}
</script>

<template>
  <div class="row">
    <button type="button" class="btn" @click="createDeck">{{ t('deck.actions.create') }}</button>
    <button type="button" class="btn" @click="copyGuide">{{ t('deck.actions.copyGuide') }}</button>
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
