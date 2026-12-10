<script setup lang="ts">
import { ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from './Icon.vue'

/**
 * A modal dialog with a title and a close button, on the native <dialog>: it keeps the focus
 * inside, closes with Esc or a click outside, and fills the screen on phones. Its content stays
 * in the page while closed, so file inputs in it keep working.
 */
defineProps<{
  /** Shown at the top, and the dialog's accessible name. */
  title: string
  /** Wider than usual, for content side by side (a form and its preview). */
  wide?: boolean
}>()

const emit = defineEmits<{
  /** The dialog closed, however that happened. */
  close: []
}>()

defineSlots<{
  /** The content, which scrolls when it is taller than the screen. */
  default: () => unknown
  /** Buttons along the bottom, outside the scrolling part. */
  footer?: () => unknown
}>()

const { t } = useTranslation()
const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()

/** Something that can take the focus back once the dialog closes. */
interface FocusTarget {
  focus(): void
}

/**
 * Whether the last press started on the backdrop. A text selection dragged out of the content
 * ends with a click on the <dialog> too, and must not close it.
 */
let pressedOutside = false
/** Where the focus goes on closing if the browser can't put it back, see `open()`. */
let returnTo: FocusTarget | null = null

function onPointerDown(event: PointerEvent): void {
  pressedOutside = event.target === dialog.value
}

/** A click on the backdrop lands on the <dialog> itself; one on its content doesn't. */
function onClick(event: MouseEvent): void {
  if (pressedOutside && event.target === dialog.value) dialog.value?.close()
}

/**
 * The browser puts the focus back where it was before the dialog opened. When that place is
 * gone (an entry of a menu that has closed since), the focus stays in the dialog while it fades
 * out, and is then lost: it goes to `returnTo` instead.
 */
function onClose(): void {
  const target = returnTo
  returnTo = null
  const active = document.activeElement
  const stranded = !active || active === document.body || dialog.value?.contains(active)
  if (target && stranded) target.focus()
  emit('close')
}

defineExpose({
  /**
   * Shows the dialog over the page. `returnFocusTo` takes the focus when the dialog closes, if
   * what opened it can't (e.g. it was in a menu that is closed by then).
   */
  open: (returnFocusTo?: FocusTarget) => {
    returnTo = returnFocusTo ?? null
    if (!dialog.value?.open) dialog.value?.showModal()
  },
  close: () => dialog.value?.close(),
})
</script>

<template>
  <!--
    The click handler only closes the dialog from a click on the backdrop, for the pointer. The
    keyboard has Esc (native to <dialog>) and the Close button for the same.
  -->
  <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
  <dialog
    ref="dialog"
    class="dialog"
    :class="{ wide }"
    :aria-labelledby="titleId"
    @close="onClose"
    @pointerdown="onPointerDown"
    @click="onClick"
  >
    <!-- <div>s, not <header> and <footer>: those would be the page's banner and contentinfo. -->
    <div class="frame">
      <div class="top">
        <h2 :id="titleId">{{ title }}</h2>
        <button
          type="button"
          class="btn quiet icon-only"
          :aria-label="t('app.close')"
          @click="dialog?.close()"
        >
          <Icon name="close" />
        </button>
      </div>
      <div class="body">
        <slot />
      </div>
      <div v-if="$slots.footer" class="bottom">
        <slot name="footer" />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(560px, calc(100vw - 32px));
  max-height: min(760px, calc(100dvh - 32px));
  padding: 0;
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  background: var(--bg);
  color: var(--ink);
  box-shadow: 0 24px 60px rgb(0 0 0 / 0.35);
}
/* Phones fill the screen with any dialog, see below. */
@media (min-width: 601px) {
  .dialog.wide {
    width: min(880px, calc(100vw - 32px));
  }
}
.dialog::backdrop {
  background: rgb(20 16 10 / 0.5);
}

/*
  It rises into place as the page dims, and sinks away when closed. While it fades out it lets
  clicks through, to the page that is already usable again.
*/
.dialog,
.dialog::backdrop {
  transition:
    opacity 0.18s,
    translate 0.18s,
    display 0.18s allow-discrete,
    overlay 0.18s allow-discrete;
}
.dialog:not([open]),
.dialog:not([open])::backdrop {
  opacity: 0;
  pointer-events: none;
}
.dialog:not([open]) {
  translate: 0 10px;
}
@starting-style {
  .dialog[open],
  .dialog[open]::backdrop {
    opacity: 0;
  }
  .dialog[open] {
    translate: 0 10px;
  }
}
@media (max-width: 600px) {
  .dialog {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    border: 0;
    border-radius: 0;
  }
}

/*
  The dialog's box itself has no padding, so that clicks on it only come from the backdrop. The
  frame fills the room inside its border and never more, so that only the body scrolls: a frame
  as tall as the dialog's max-height would overflow it by the border, and scroll it too.
*/
.dialog[open] {
  display: flex;
  flex-direction: column;
}
.frame {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 12px 6px 24px;
}
.top h2 {
  margin: 0;
  font: 700 22px/1.2 var(--font-title);
}

/* Scrolling past either end of the content stops there, rather than moving on to the page. */
.body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  padding: 10px 24px 24px;
}

/*
  The main button at the right, where every dialog has it; a second one (Delete deck) goes to the
  left, away from it.
*/
.bottom {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 24px;
  border-top: 1px solid var(--line);
}
.bottom > :first-child:not(:last-child) {
  margin-inline-end: auto;
}
</style>
