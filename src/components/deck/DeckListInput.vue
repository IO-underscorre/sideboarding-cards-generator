<script setup lang="ts">
import { useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import InfoTip from '@/components/ui/InfoTip.vue'
import { useListSummary } from '@/composables/useListSummary'
import { LIMITS } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const summary = useListSummary()
const field = useId()
const count = useId()
const hint = useId()
/** The explanation's paragraphs: what can be pasted, where the sideboard starts, later changes. */
const INFO = ['formats', 'sideboard', 'changes'] as const

function onInput(event: Event): void {
  store.updateDeck('list', (event.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <div class="field">
    <!-- The label stays "Deck list"; the count, which changes as the list is typed, describes it. -->
    <div class="label-row">
      <div class="label-info">
        <label class="field-label" :for="field">{{ t('deck.list') }}</label>
        <InfoTip :label="t('app.moreInfo', { field: t('deck.list') })">
          <p v-for="part in INFO" :key="part">{{ t(`deck.listInfo.${part}`) }}</p>
        </InfoTip>
      </div>
      <b :id="count">{{ summary }}</b>
    </div>
    <textarea
      :id="field"
      rows="12"
      spellcheck="false"
      :maxlength="LIMITS.deckList"
      :aria-describedby="`${count} ${hint}`"
      :placeholder="t('deck.listPlaceholder')"
      :value="store.deck.list"
      @input="onInput"
    />
    <span :id="hint" class="hint">{{ t('deck.listHint') }}</span>
  </div>
</template>

<style scoped>
.label-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 6px;
}
.label-row b {
  font-size: 16px;
  font-weight: 600;
}

textarea {
  font: 14px/1.5 var(--font-mono);
  min-height: 240px;
}
</style>
