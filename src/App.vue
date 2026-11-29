<script setup lang="ts">
import DeckEditor from '@/components/deck/DeckEditor.vue'
import MatPanel from '@/components/mat/MatPanel.vue'
import MatchupSection from '@/components/matchup/MatchupSection.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
import UpdatePrompt from '@/components/ui/UpdatePrompt.vue'
import { useShortcuts } from '@/composables/useShortcuts'

useShortcuts()
</script>

<template>
  <div class="app">
    <MatPanel />
    <main class="editor">
      <DeckEditor />
      <MatchupSection />
    </main>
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
  max-width: 880px;
  width: 100%;
}
</style>
