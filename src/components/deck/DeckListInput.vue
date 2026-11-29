<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { totalQty } from '@/domain/cards'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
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
      :aria-label="t('deck.list')"
      :placeholder="t('deck.listPlaceholder')"
      :value="store.deck.list"
      @input="onInput"
    />
    <span class="hint">{{ t('deck.listHint') }}</span>
  </details>
  <!-- Suggestions for the "other card" fields in the matchup editor. -->
  <datalist id="known-cards">
    <option v-for="name in store.knownCardNames" :key="name" :value="name" />
  </datalist>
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
