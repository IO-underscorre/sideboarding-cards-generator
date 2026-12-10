<script setup lang="ts">
import { ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import InfoPanel from '@/components/ui/InfoPanel.vue'
import InfoToggle from '@/components/ui/InfoToggle.vue'
import { useListSummary } from '@/composables/useListSummary'
import { LIMITS } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const summary = useListSummary()
const field = useId()
const count = useId()
const hint = useId()
const infoId = useId()
/** Whether the explanation behind the "i" is shown. */
const info = ref(false)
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
        <InfoToggle
          v-model="info"
          :label="t('app.moreInfo', { field: t('deck.list') })"
          :controls="infoId"
        />
      </div>
      <b :id="count">{{ summary }}</b>
    </div>
    <!-- Hidden while the explanation, which says the same and more, is shown. -->
    <span v-show="!info" :id="hint" class="hint">{{ t('deck.listHint') }}</span>
    <InfoPanel :id="infoId" :open="info">
      <p v-for="part in INFO" :key="part">{{ t(`deck.listInfo.${part}`) }}</p>
    </InfoPanel>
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
