import { reactive, readonly } from 'vue'

/** The one toast of the app. */
interface ToastState {
  /** Changes with every message, even a repeated one. */
  id: number
  /** Text read out by screen readers too (the toast is a live region). */
  message: string
  /** Offer to undo the edit the message is about. */
  undoable: boolean
  /** False once it timed out or was dismissed; the message stays until the next one. */
  visible: boolean
}

const state = reactive<ToastState>({ id: 0, message: '', undoable: false, visible: false })
/** Hides the toast after a few seconds; restarted by every new message. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Hides the toast at once, e.g. after its Undo was used. */
function hide(): void {
  state.visible = false
}

/**
 * Shows a short message at the bottom of the screen. With `undoable`, call it right after the
 * edit it reports: the Undo button undoes that edit, and goes away once anything else changes.
 */
function show(message: string, { undoable = false } = {}): void {
  state.id++
  state.message = message
  state.undoable = undoable
  state.visible = true
  clearTimeout(timer)
  timer = setTimeout(hide, undoable ? 6000 : 2800)
}

/** One toast for the whole app. */
export function useToast() {
  return { toast: readonly(state), show, hide }
}
