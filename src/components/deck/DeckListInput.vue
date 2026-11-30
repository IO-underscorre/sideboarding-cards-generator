<script setup lang="ts">
import { useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useListSummary } from '@/composables/useListSummary'
import { LIMITS } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const summary = useListSummary()
const field = useId()
const hint = useId()

function onInput(event: Event): void {
  store.updateDeck('list', (event.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <div class="field">
    <label class="field-label" :for="field">
      {{ t('deck.list') }} <b>{{ summary }}</b>
    </label>
    <textarea
      :id="field"
      rows="12"
      spellcheck="false"
      :maxlength="LIMITS.deckList"
      :aria-describedby="hint"
      :placeholder="t('deck.listPlaceholder')"
      :value="store.deck.list"
      @input="onInput"
    />
    <span :id="hint" class="hint">{{ t('deck.listHint') }}</span>
  </div>
</template>

<style scoped>
label b {
  margin-left: 6px;
  color: var(--ink);
  font-weight: 600;
}

textarea {
  font: 14px/1.5 var(--font-mono);
  min-height: 240px;
}
</style>
