import { watch } from 'vue'
import { saveState } from '@/services/storage'
import type { useDecksStore } from './decks'

/** Saving waits for a pause in the edits this long. */
const SAVE_DELAY_MS = 400

/** Saves at once if anything is pending; does nothing until {@link startAutosave} sets it up. */
let flush: () => Promise<void> = () => Promise.resolve()

/**
 * Saves the decks to IndexedDB shortly after every change, and right away when the page is
 * hidden or closed, so the last keystrokes aren't lost. Start it once, after `store.load()`.
 */
export function startAutosave(store: ReturnType<typeof useDecksStore>): void {
  let timer: ReturnType<typeof setTimeout> | undefined

  flush = async () => {
    clearTimeout(timer)
    timer = undefined
    try {
      await saveState(store.persisted)
      store.saveStatus = 'saved'
    } catch {
      store.saveStatus = 'error'
    }
  }

  watch(
    () => store.persisted,
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => void flush(), SAVE_DELAY_MS)
    },
    { deep: true },
  )

  const flushPending = () => {
    if (timer !== undefined) void flush()
  }
  window.addEventListener('pagehide', flushPending)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending()
  })
}

/** Writes the decks right away, e.g. before reloading for an update. */
export const saveNow = (): Promise<void> => flush()
