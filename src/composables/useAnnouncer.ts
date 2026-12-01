/**
 * @file Messages for screen readers only: what changed after an action whose result shows on
 * screen but not where the focus is (an undo, a card moved, the copies of a card). The
 * ScreenReaderAnnouncer component reads them out through a live region that is always in the
 * page, so every message is announced.
 */
import { readonly, ref } from 'vue'

/** How long the region stays empty before a new message, in ms: long enough for a repeat. */
const CLEAR_MS = 60

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
/** The messages waiting for the region, joined: none is lost to the one that follows it. */
let pending = ''

/**
 * Reads `text` out, politely: after what the screen reader is saying. The region is emptied
 * first, so the same message twice in a row (two presses of "One more") is read out twice.
 * Messages that come together (a card's copies, then the warning that its text is too long) are
 * read out together, in order.
 */
export function announce(text: string): void {
  clearTimeout(timer)
  pending = pending ? `${pending} ${text}` : text
  message.value = ''
  timer = setTimeout(() => {
    message.value = pending
    pending = ''
  }, CLEAR_MS)
}

/** The message being read out, for the live region, and {@link announce}. */
export function useAnnouncer() {
  return { message: readonly(message), announce }
}
