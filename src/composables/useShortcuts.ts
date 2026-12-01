import { onBeforeUnmount, onMounted } from 'vue'
import { useCardStep } from './useCardStep'
import { useToast } from './useToast'
import { useUndo } from './useUndo'

/** True when a key goes to a form field, which keeps its own undo and cursor keys. */
const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest('input, textarea, select, [contenteditable]') !== null

/** True while a modal dialog is open: the page under it must not change behind it. */
const dialogIsOpen = () => document.querySelector('dialog:modal') !== null

/**
 * True while a popover (the ⋯ menu) is open: its own keys come first. A browser without popovers
 * rejects the selector, and has no menu open either: the shortcuts must keep working there.
 */
function menuIsOpen(): boolean {
  try {
    return document.querySelector(':popover-open') !== null
  } catch {
    return false
  }
}

/**
 * Ctrl/⌘+Z undoes; ← and → move between cards; Esc closes the toast. They are left alone while
 * typing, so fields keep their own undo and cursor keys, and while a dialog or a menu is open,
 * so nothing changes out of sight behind it.
 */
export function useShortcuts(): void {
  const { undo } = useUndo()
  const { step } = useCardStep()
  const { toast, hide } = useToast()

  function onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || dialogIsOpen() || menuIsOpen()) return
    if (event.key === 'Escape') {
      if (toast.visible) hide()
      return
    }
    if (isTyping(event.target)) return
    const modifier = event.ctrlKey || event.metaKey
    if (modifier && !event.shiftKey && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      undo()
    } else if (!modifier && !event.altKey) {
      if (event.key === 'ArrowLeft') step(-1)
      else if (event.key === 'ArrowRight') step(1)
    }
  }

  onMounted(() => document.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
}
