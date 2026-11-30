<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'
import ColorDots from './ColorDots.vue'

const emit = defineEmits<{
  /** The add button was pressed: the parent adds a matchup and focuses its name. */
  add: []
}>()

const { t } = useTranslation()
const store = useDecksStore()
</script>

<template>
  <div class="pills">
    <button
      v-for="m in store.deck.matchups"
      :key="m.id"
      type="button"
      class="pill"
      :aria-current="m.id === store.matchup?.id"
      @click="store.selectMatchup(m.id)"
    >
      <ColorDots :colors="m.colors" />
      <span>{{ m.name || t('matchup.untitled') }}</span>
    </button>
    <button type="button" class="pill add" :aria-label="t('matchup.addLabel')" @click="emit('add')">
      <Icon name="add" />{{ t('matchup.add') }}
    </button>
  </div>
</template>

<style scoped>
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.pill {
  min-height: var(--tap);
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--field);
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.pill[aria-current='true'] {
  background: var(--ink);
  color: var(--bg);
  border-color: var(--ink);
}
.pill.add {
  gap: 4px;
  padding-left: 12px;
  border-style: dashed;
  color: var(--accent);
  background: transparent;
}
</style>
