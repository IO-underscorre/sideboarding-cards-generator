import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** A toast of its own for each test: its state lives in the module. */
async function freshToast() {
  vi.resetModules()
  const { useToast } = await import('../useToast')
  return useToast()
}

describe('the toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('goes away after its time, a longer one when it offers Undo', async () => {
    const { toast, show } = await freshToast()
    show('Copied.')
    vi.advanceTimersByTime(4999)
    expect(toast.visible).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.visible).toBe(false)

    show('Matchup deleted.', { undoable: true })
    vi.advanceTimersByTime(7999)
    expect(toast.visible).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.visible).toBe(false)
  })

  it('stays while the pointer or the focus is on it, until both have left (WCAG 2.2.1)', async () => {
    const { toast, show, hold, release } = await freshToast()
    show('Matchup deleted.', { undoable: true })
    hold('focus')
    hold('pointer')
    release('pointer')
    vi.advanceTimersByTime(60_000)
    expect(toast.visible).toBe(true)

    release('focus')
    vi.advanceTimersByTime(7999)
    expect(toast.visible).toBe(true)
    vi.advanceTimersByTime(1)
    expect(toast.visible).toBe(false)
  })

  it('keeps a new message in view while the toast is held', async () => {
    const { toast, show, hold, release } = await freshToast()
    show('Matchup deleted.', { undoable: true })
    hold('pointer')
    show('Copied.')
    vi.advanceTimersByTime(60_000)
    expect(toast).toMatchObject({ message: 'Copied.', visible: true })

    release('pointer')
    vi.advanceTimersByTime(5000)
    expect(toast.visible).toBe(false)
  })

  it('closes at once when hidden, held or not', async () => {
    const { toast, show, hide, hold } = await freshToast()
    show('Matchup deleted.', { undoable: true })
    hold('focus')
    hide()
    expect(toast.visible).toBe(false)
  })
})
