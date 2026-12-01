<script setup lang="ts">
import { ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppBar from '@/components/app/AppBar.vue'
import DeckBar from '@/components/deck/DeckBar.vue'
import MatPanel from '@/components/mat/MatPanel.vue'
import PrintSheet from '@/components/mat/PrintSheet.vue'
import MatchupSection from '@/components/matchup/MatchupSection.vue'
import ScreenReaderAnnouncer from '@/components/ui/ScreenReaderAnnouncer.vue'
import ToastHost from '@/components/ui/ToastHost.vue'
import UpdatePrompt from '@/components/ui/UpdatePrompt.vue'
import { useMediaQuery } from '@/composables/useMediaQuery'
import { useShortcuts } from '@/composables/useShortcuts'

useShortcuts()

const { t } = useTranslation()
const editor = ref<HTMLElement | null>(null)
const editorId = useId()

/**
 * Two columns from 900px (the same breakpoint as the styles below): the print sheet sits under
 * the card on the mat. On narrower screens it comes after the editor, so the editor isn't a
 * whole screen down.
 */
const twoColumns = useMediaQuery('(min-width: 900px)')

/**
 * The skip link moves the focus into the editor itself, rather than following its href, which
 * would leave the hash in the address. The next Tab reaches the editor's first control.
 */
function skipToEditor(): void {
  editor.value?.focus()
}
</script>

<template>
  <a class="skip-link" :href="`#${editorId}`" @click.prevent="skipToEditor">{{ t('app.skip') }}</a>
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
    <main :id="editorId" ref="editor" class="editor" tabindex="-1">
      <div class="editor-content">
        <MatchupSection />
      </div>
    </main>
    <div v-if="!twoColumns" class="sheet-panel">
      <PrintSheet />
    </div>
  </div>
  <ScreenReaderAnnouncer />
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
    scroll-padding: var(--scroll-clearance);
  }
}

.editor {
  padding: clamp(20px, 3.5vw, 40px);
}
/*
  Reached through the skip link, or when a toast closes under the focus and the place it came
  from is gone: the focus moves on from here, so it needs no ring of its own.
*/
.editor:focus {
  outline: none;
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
