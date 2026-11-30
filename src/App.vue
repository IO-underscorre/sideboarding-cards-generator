<script setup lang="ts">
import DeckEditor from '@/components/deck/DeckEditor.vue'
import MatPanel from '@/components/mat/MatPanel.vue'
import PrintSheet from '@/components/mat/PrintSheet.vue'
import MatchupSection from '@/components/matchup/MatchupSection.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
import UpdatePrompt from '@/components/ui/UpdatePrompt.vue'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { useShortcuts } from '@/composables/useShortcuts'

useShortcuts()

/**
 * Two columns from 900px (the same breakpoint as the styles below): the print sheet sits under
 * the card on the mat. On narrower screens it comes after the editor, so the editor isn't a
 * whole screen down.
 */
const twoColumns = useMediaQuery('(min-width: 900px)')
</script>

<template>
  <div class="app">
    <MatPanel>
      <!-- On the template, not the component: without a slot the mat leaves out its divider. -->
      <template v-if="twoColumns" #default>
        <PrintSheet />
      </template>
    </MatPanel>
    <main class="editor">
      <DeckEditor />
      <MatchupSection />
    </main>
    <div v-if="!twoColumns" class="sheet-panel">
      <PrintSheet />
    </div>
  </div>
  <ToastHost />
  <UpdatePrompt />
</template>

<style scoped>
.app {
  display: grid;
}
@media (min-width: 900px) {
  .app {
    grid-template-columns: minmax(360px, 440px) minmax(0, 1fr);
  }
}

.editor {
  padding: clamp(20px, 3.5vw, 44px);
  max-width: 960px;
  width: 100%;
  justify-self: center;
}

.sheet-panel {
  background: var(--mat);
  border-top: 1px solid var(--line);
  padding: 24px clamp(16px, 3vw, 32px) 32px;
}
</style>
