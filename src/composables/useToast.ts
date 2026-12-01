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

/**
 * How long a toast stays, in ms: long enough to read it, longer when it offers Undo. The time
 * stops while the pointer or the focus is on the toast (WCAG 2.2.1), and Esc closes it.
 */
const DURATION_MS = { plain: 5000, undoable: 8000 } as const

const state = reactive<ToastState>({ id: 0, message: '', undoable: false, visible: false })
/** Hides the toast after a few seconds; restarted by every new message. */
let timer: ReturnType<typeof setTimeout> | undefined

/** Hides the toast at once, e.g. after its Undo was used. */
function hide(): void {
  clearTimeout(timer)
  state.visible = false
}

/** Starts (or starts again) the time before the toast goes away. */
function startTimer(): void {
  clearTimeout(timer)
  timer = setTimeout(hide, state.undoable ? DURATION_MS.undoable : DURATION_MS.plain)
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
  startTimer()
}

/** Keeps the toast in view while it is being read or used: the pointer or the focus is on it. */
function hold(): void {
  clearTimeout(timer)
}

/** Lets the toast go away again, after the whole time, once the pointer and focus leave it. */
function release(): void {
  if (state.visible) startTimer()
}

/** One toast for the whole app. */
export function useToast() {
  return { toast: readonly(state), show, hide, hold, release }
}
