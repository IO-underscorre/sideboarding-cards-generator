/** Settings of {@link createHistory}. */
export interface HistoryOptions {
  /** Steps kept; older ones are dropped. */
  limit: number
  /** Records with the same key less than this many ms apart make up a single step. */
  coalesceMs: number
}

/** An undo stack of states of type `T`, as made by {@link createHistory}. */
export interface History<T> {
  /**
   * Call before each edit. Saves the state from before the edit as a step to go back to,
   * unless the edit continues the previous one (same `key`, soon after). `state` is only
   * called when a step is actually saved.
   */
  record(state: () => T, key?: string): void
  /** Removes and returns the latest step, or undefined if there is none. */
  undo(): T | undefined
  /** Steps that can be undone. */
  readonly size: number
}

/** An undo stack in which quick edits to the same field (typing) are undone together. */
export function createHistory<T>({ limit, coalesceMs }: HistoryOptions): History<T> {
  const steps: T[] = []
  let lastKey = ''
  let lastTime = 0

  return {
    record(state, key = '') {
      const now = Date.now()
      if (!key || key !== lastKey || now - lastTime > coalesceMs) {
        steps.push(state())
        if (steps.length > limit) steps.shift()
      }
      lastKey = key
      lastTime = now
    },
    undo() {
      // Whatever comes next starts a new step, even in the same field.
      lastKey = ''
      return steps.pop()
    },
    get size() {
      return steps.length
    },
  }
}
