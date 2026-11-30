import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHistory } from '../history'

describe('createHistory', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('undoes steps in reverse order', () => {
    const history = createHistory<number>({ limit: 10, coalesceMs: 1000 })
    history.record(() => 1)
    history.record(() => 2)
    expect(history.size).toBe(2)
    expect(history.undo()).toBe(2)
    expect(history.undo()).toBe(1)
    expect(history.undo()).toBeUndefined()
  })

  it('merges quick edits with the same key into one step', () => {
    const history = createHistory<string>({ limit: 10, coalesceMs: 1000 })
    const state = vi.fn(() => 'before typing')
    history.record(state, 'name')
    vi.advanceTimersByTime(500)
    history.record(state, 'name')
    vi.advanceTimersByTime(500)
    history.record(state, 'name')
    expect(history.size).toBe(1)
    // The state is only computed for steps that are kept.
    expect(state).toHaveBeenCalledTimes(1)
  })

  it('starts a new step after a pause, for another key, or for edits without a key', () => {
    const history = createHistory<number>({ limit: 10, coalesceMs: 1000 })
    history.record(() => 1, 'name')
    vi.advanceTimersByTime(1500)
    history.record(() => 2, 'name')
    history.record(() => 3, 'notes')
    history.record(() => 4)
    history.record(() => 5)
    expect(history.size).toBe(5)
  })

  it('starts a new step after an undo, even in the same field', () => {
    const history = createHistory<number>({ limit: 10, coalesceMs: 1000 })
    history.record(() => 1, 'name')
    history.undo()
    history.record(() => 2, 'name')
    expect(history.size).toBe(1)
  })

  it('drops the oldest steps past the limit', () => {
    const history = createHistory<number>({ limit: 2, coalesceMs: 1000 })
    history.record(() => 1)
    history.record(() => 2)
    history.record(() => 3)
    expect(history.undo()).toBe(3)
    expect(history.undo()).toBe(2)
    expect(history.undo()).toBeUndefined()
  })
})
