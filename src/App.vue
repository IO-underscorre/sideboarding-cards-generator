<script setup lang="ts">
import AppBar from '@/components/app/AppBar.vue'
import DeckBar from '@/components/deck/DeckBar.vue'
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
  <!-- Three levels, top down: the site, the deck, the matchup. -->
  <div class="shell">
    <AppBar class="full" />
    <DeckBar class="full" />
    <MatPanel>
      <!-- On the template, not the component: without a slot the mat leaves out its divider. -->
      <template v-if="twoColumns" #default>
        <PrintSheet />
      </template>
    </MatPanel>
    <main class="editor">
      <div class="editor-content">
        <MatchupSection />
      </div>
    </main>
    <div v-if="!twoColumns" class="sheet-panel">
      <PrintSheet />
    </div>
  </div>
  <ToastHost />
  <UpdatePrompt />
</template>

<style scoped>
.shell {
  display: grid;
}
/*
  Two columns: the bars stay at the top of the window, and the mat and the editor each scroll on
  their own, so the card is always in view while editing.
*/
@media (min-width: 900px) {
  .shell {
    height: 100vh;
    height: 100dvh;
    grid-template-columns: minmax(360px, 440px) minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
  }
  .full {
    grid-column: 1 / -1;
  }
  .editor {
    overflow-y: auto;
    scrollbar-width: thin;
  }
}

.editor {
  padding: clamp(20px, 3.5vw, 40px);
}
.editor-content {
  max-width: 960px;
  margin-inline: auto;
}

.sheet-panel {
  background: var(--mat);
  border-top: 1px solid var(--line);
  padding: 24px clamp(16px, 3vw, 32px) 32px;
}
</style>
