<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import MatchupEditor from './MatchupEditor.vue'
import MatchupTabs from './MatchupTabs.vue'
import PairDialog from './PairDialog.vue'

const { t } = useTranslation()
const store = useDecksStore()
const editor = ref<InstanceType<typeof MatchupEditor> | null>(null)
const tabs = ref<InstanceType<typeof MatchupTabs> | null>(null)
const body = ref<HTMLElement | null>(null)
const addFirst = ref<HTMLButtonElement | null>(null)
const pairDialog = ref<InstanceType<typeof PairDialog> | null>(null)
const heading = useId()

/**
 * Asks what goes on the back of the matchup on show. Should its editor be gone by the time the
 * dialog closes, the focus goes to the tab of the matchup on show.
 */
function addFace(): void {
  if (store.matchup) {
    void pairDialog.value?.open(store.matchup.id, { focus: () => tabs.value?.focusSelected() })
  }
}

/** Adds a matchup and puts the cursor in its name, ready to type. */
async function add(): Promise<void> {
  store.addMatchup()
  await nextTick()
  editor.value?.focusName()
}

// When the card on show changes (Duplicate, Delete matchup, ← → pressed in the editor), the
// editor is built anew for it and the button that had the focus is gone. The focus then moves
// to the tab of the card now on show, which says where it landed, or to "Add the first one"
// when no matchup is left. 'pre': the old editor is still in the page, holding the focus.
watch(
  () => store.matchup?.id,
  async () => {
    if (!body.value?.contains(document.activeElement)) return
    await nextTick()
    const active = document.activeElement
    if (active && active !== document.body) return
    if (store.matchup) tabs.value?.focusSelected()
    else addFirst.value?.focus()
  },
  { flush: 'pre' },
)
</script>

<template>
  <section class="matchups" :aria-labelledby="heading">
    <h2 :id="heading" class="section-title">{{ t('matchup.heading') }}</h2>
    <MatchupTabs ref="tabs" @add="add" />
    <div ref="body">
      <!-- Keyed by id so per-matchup state (half-typed card names) resets on switch. -->
      <MatchupEditor
        v-if="store.matchup"
        :key="store.matchup.id"
        ref="editor"
        :matchup="store.matchup"
        @add-face="addFace"
      />
      <div v-else class="empty">
        <p>{{ t('matchup.empty') }}</p>
        <button ref="addFirst" type="button" class="btn primary" @click="add">
          {{ t('matchup.addFirst') }}
        </button>
      </div>
    </div>
    <!-- Outside the editor, which is built anew for the face it adds. -->
    <PairDialog ref="pairDialog" />
  </section>
</template>

<style scoped>
.section-title {
  margin: 0 0 14px;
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
