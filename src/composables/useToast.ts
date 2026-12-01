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

/** What can keep the toast in view: the pointer over it, the focus inside it. */
export type ToastHold = 'pointer' | 'focus'

const state = reactive<ToastState>({ id: 0, message: '', undoable: false, visible: false })
/** Hides the toast after a few seconds; restarted by every new message. */
let timer: ReturnType<typeof setTimeout> | undefined
/** What keeps the toast in view now: the time only runs while this is empty. */
const holds = new Set<ToastHold>()

/** Hides the toast at once, e.g. after its Undo was used. */
function hide(): void {
  clearTimeout(timer)
  state.visible = false
}

/** Starts (or starts again) the time before the toast goes away, unless something holds it. */
function startTimer(): void {
  clearTimeout(timer)
  if (holds.size) return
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
function hold(by: ToastHold): void {
  holds.add(by)
  clearTimeout(timer)
}

/**
 * Lets the toast go away again, after the whole time, once `by` leaves it, unless the other
 * one is still on it: the pointer leaving doesn't count while the focus is inside.
 */
function release(by: ToastHold): void {
  holds.delete(by)
  if (state.visible) startTimer()
}

/** One toast for the whole app. */
export function useToast() {
  return { toast: readonly(state), show, hide, hold, release }
}
