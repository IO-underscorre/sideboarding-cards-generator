<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { totalQty } from '@/domain/cards'
import { LIMITS } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
/** Whether the list is unfolded; it starts folded, as most visits don't change it. */
const isOpen = ref(false)

const summary = computed(() => {
  const { main, side } = store.pools
  return main.length || side.length
    ? t('deck.listSummary', { main: totalQty(main), side: totalQty(side) })
    : t('deck.listEmpty')
})

function onToggle(event: Event): void {
  isOpen.value = (event.target as HTMLDetailsElement).open
}

function onInput(event: Event): void {
  store.updateDeck('list', (event.target as HTMLTextAreaElement).value)
}

defineExpose({
  /** Opens the list, for a deck just created. */
  open: () => {
    isOpen.value = true
  },
})
</script>

<template>
  <details class="field list" :open="isOpen" @toggle="onToggle">
    <summary class="field-label">
      {{ t('deck.list') }} <b>{{ summary }}</b>
    </summary>
    <textarea
      rows="12"
      spellcheck="false"
      :maxlength="LIMITS.deckList"
      :aria-label="t('deck.list')"
      :placeholder="t('deck.listPlaceholder')"
      :value="store.deck.list"
      @input="onInput"
    />
    <span class="hint">{{ t('deck.listHint') }}</span>
  </details>
</template>

<style scoped>
summary {
  cursor: pointer;
  min-height: var(--tap);
  display: flex;
  align-items: center;
  gap: 8px;
}
summary b {
  color: var(--ink);
  font-weight: 600;
}

textarea {
  font: 14px/1.5 var(--font-mono);
  min-height: 220px;
}
</style>
