import { onBeforeUnmount, onMounted } from 'vue'
import { useDecksStore } from '@/stores/decks'

/** True when a key goes to a form field, which keeps its own undo and cursor keys. */
const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest('input, textarea, select, [contenteditable]') !== null

/**
 * Ctrl/⌘+Z undoes; ← and → move between cards. Both are left alone while typing, so fields
 * keep their own undo and cursor keys.
 */
export function useShortcuts(): void {
  const store = useDecksStore()

  function onKeydown(event: KeyboardEvent): void {
    if (isTyping(event.target)) return
    const modifier = event.ctrlKey || event.metaKey
    if (modifier && !event.shiftKey && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      store.undo()
    } else if (!modifier && !event.altKey) {
      if (event.key === 'ArrowLeft') store.step(-1)
      else if (event.key === 'ArrowRight') store.step(1)
    }
  }

  onMounted(() => document.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
}
