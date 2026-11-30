import { reactive, readonly } from 'vue'

interface ToastState {
  /** Changes with every message, even a repeated one. */
  id: number
  message: string
  /** Offer to undo the edit the message is about. */
  undoable: boolean
  visible: boolean
}

const state = reactive<ToastState>({ id: 0, message: '', undoable: false, visible: false })
let timer: ReturnType<typeof setTimeout> | undefined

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
