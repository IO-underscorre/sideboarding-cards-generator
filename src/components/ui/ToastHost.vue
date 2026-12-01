<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useToast } from '@/composables/useToast'
import { useUndo } from '@/composables/useUndo'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const { toast, hide, hold, release } = useToast()
const { undo: undoLast } = useUndo()

/** The store revision right after the edit the message reports. */
const reported = ref(-1)
// 'sync': read the revision the moment the message is shown, before anything else can change.
watch(
  () => toast.id,
  () => {
    reported.value = store.revision
  },
  { flush: 'sync' },
)

/** Undo would undo something else once there has been another edit (or an undo) since. */
const canUndo = computed(() => toast.undoable && store.revision === reported.value)

function undo(): void {
  undoLast()
  hide()
}

/** Leaving the toast with the focus restarts its time, unless the focus moved inside it. */
function onFocusOut(event: FocusEvent): void {
  const toastEl = event.currentTarget as HTMLElement
  if (!toastEl.contains(event.relatedTarget as Node | null)) release()
}
</script>

<template>
  <!--
    Always in the page and in the accessibility tree, hidden only to the eye while idle: a live
    region that appears together with its text is often not read out. The pointer and focus
    handlers only hold the toast while it is being read or used; they don't make it a control.
  -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    class="toast inverse"
    :class="{ shown: toast.visible }"
    @mouseenter="hold"
    @mouseleave="release"
    @focusin="hold"
    @focusout="onFocusOut"
  >
    <span role="status">{{ toast.visible ? toast.message : '' }}</span>
    <button
      v-if="toast.visible && canUndo"
      type="button"
      class="btn"
      aria-keyshortcuts="Control+Z Meta+Z"
      @click="undo"
    >
      {{ t('toast.undo') }}
    </button>
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 9;
  max-width: calc(100vw - 32px);
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 16px;
  border-radius: 12px;
  translate: -50% 0;
  transition:
    opacity 0.18s,
    translate 0.18s;
}
/* Idle: invisible and out of the way, but still there for screen readers. */
.toast:not(.shown) {
  opacity: 0;
  translate: -50% 8px;
  pointer-events: none;
}
</style>
