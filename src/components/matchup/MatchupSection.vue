<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import MatchupEditor from './MatchupEditor.vue'
import MatchupTabs from './MatchupTabs.vue'

const { t } = useTranslation()
const store = useDecksStore()
const editor = ref<InstanceType<typeof MatchupEditor> | null>(null)

/** Adds a matchup and puts the cursor in its name, ready to type. */
async function add(): Promise<void> {
  store.addMatchup()
  await nextTick()
  editor.value?.focusName()
}
</script>

<template>
  <section class="matchups" aria-labelledby="matchups-heading">
    <h2 id="matchups-heading" class="section-title">{{ t('matchup.heading') }}</h2>
    <MatchupTabs @add="add" />
    <!-- Keyed by id so per-matchup state (half-typed card names) resets on switch. -->
    <MatchupEditor
      v-if="store.matchup"
      :key="store.matchup.id"
      ref="editor"
      :matchup="store.matchup"
    />
    <div v-else class="empty">
      <p>{{ t('matchup.empty') }}</p>
      <button type="button" class="btn primary" @click="add">{{ t('matchup.addFirst') }}</button>
    </div>
  </section>
</template>

<style scoped>
.section-title {
  margin: 36px 0 14px;
}

.empty {
  padding: 24px;
  border: 1px dashed var(--line-strong);
  border-radius: 12px;
  text-align: center;
}
.empty p {
  margin: 0 0 12px;
}
</style>
