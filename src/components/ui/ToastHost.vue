<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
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
/** Whether the toast offers its Undo button. */
const offersUndo = computed(() => toast.visible && canUndo.value)

const root = ref<HTMLElement | null>(null)
/** Where the focus was before it came into the toast: it goes back there when the toast closes. */
let cameFrom: HTMLElement | null = null

function undo(): void {
  undoLast()
  hide()
}

/** The focus coming into the toast holds it, and the toast remembers where the focus was. */
function onFocusIn(event: FocusEvent): void {
  const from = event.relatedTarget
  if (from instanceof HTMLElement && !root.value?.contains(from)) cameFrom = from
  hold('focus')
}

/** Leaving the toast with the focus restarts its time, unless the focus moved inside it. */
function onFocusOut(event: FocusEvent): void {
  if (root.value?.contains(event.relatedTarget as Node | null)) return
  cameFrom = null
  release('focus')
}

// Undo, Esc or another edit takes the button away. If it has the focus, the focus goes back
// where it came from, or to the editor if that is gone (an undo can rebuild it): never to the
// page's body. 'pre': to see the focus while the button is still in the page; the target is
// chosen once the page is updated, so it is one that stays.
watch(
  offersUndo,
  async (offered) => {
    if (offered || !root.value?.contains(document.activeElement)) return
    const back = cameFrom
    cameFrom = null
    release('focus')
    await nextTick()
    const active = document.activeElement
    if (active && active !== document.body) return
    const target = back?.isConnected ? back : document.querySelector('main')
    target?.focus()
  },
  { flush: 'pre' },
)
</script>

<template>
  <!--
    Always in the page and in the accessibility tree, hidden only to the eye while idle: a live
    region that appears together with its text is often not read out. The pointer and focus
    handlers only hold the toast while it is being read or used; they don't make it a control.
  -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    ref="root"
    class="toast inverse"
    :class="{ shown: toast.visible }"
    @mouseenter="hold('pointer')"
    @mouseleave="release('pointer')"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <span role="status">{{ toast.visible ? toast.message : '' }}</span>
    <button
      v-if="offersUndo"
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
