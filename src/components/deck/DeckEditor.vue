<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { BORDERS, LIMITS, isBorder } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'
import DeckActions from './DeckActions.vue'
import DeckListInput from './DeckListInput.vue'

const { t } = useTranslation()
const store = useDecksStore()
const nameInput = ref<HTMLInputElement | null>(null)
const listInput = ref<InstanceType<typeof DeckListInput> | null>(null)

function onName(event: Event): void {
  store.updateDeck('name', (event.target as HTMLInputElement).value)
}

function onBorder(event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  if (isBorder(value)) store.updateDeck('border', value)
}

/** A new deck starts with its list open and its name selected, ready to type over. */
async function onCreated(): Promise<void> {
  listInput.value?.open()
  await nextTick()
  nameInput.value?.focus()
  nameInput.value?.select()
}
</script>

<template>
  <section aria-labelledby="deck-heading">
    <div class="top">
      <h2 id="deck-heading" class="section-title">{{ t('deck.heading') }}</h2>
      <button type="button" class="btn" :disabled="!store.canUndo" @click="store.undo()">
        {{ t('deck.undo') }}
      </button>
    </div>

    <p v-if="store.isSample" class="note">{{ t('deck.sample') }}</p>

    <div class="grid2">
      <label class="field">
        <span class="field-label">{{ t('deck.name') }}</span>
        <input
          ref="nameInput"
          type="text"
          :maxlength="LIMITS.deckName"
          :value="store.deck.name"
          @input="onName"
        />
      </label>
      <label class="field">
        <span class="field-label">{{ t('deck.border') }}</span>
        <select :value="store.deck.border" @change="onBorder">
          <option v-for="border in BORDERS" :key="border" :value="border">
            {{ t(`deck.borders.${border}`) }}
          </option>
        </select>
      </label>
    </div>

    <DeckListInput ref="listInput" />
    <DeckActions @created="onCreated" />
  </section>
</template>

<style scoped>
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.note {
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  border-radius: var(--radius);
  padding: 10px 14px;
  margin: 0 0 16px;
  font-size: 15px;
}
</style>
