import { reactive, readonly } from 'vue'

interface ToastState {
  message: string
  /** Show an "Undo" button next to the message. */
  undoable: boolean
  visible: boolean
}

const state = reactive<ToastState>({ message: '', undoable: false, visible: false })
let timer: ReturnType<typeof setTimeout> | undefined

function hide(): void {
  state.visible = false
}

/** Shows a short message at the bottom of the screen. Undoable messages stay up longer. */
function show(message: string, { undoable = false } = {}): void {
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
