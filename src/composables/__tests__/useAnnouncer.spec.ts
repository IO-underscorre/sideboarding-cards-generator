import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** An announcer of its own for each test: its state lives in the module. */
async function freshAnnouncer() {
  vi.resetModules()
  const { useAnnouncer } = await import('../useAnnouncer')
  return useAnnouncer()
}

describe('announce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('empties the region, then reads the message out', async () => {
    const { message, announce } = await freshAnnouncer()
    announce('Last change undone.')
    expect(message.value).toBe('')
    vi.advanceTimersByTime(60)
    expect(message.value).toBe('Last change undone.')
  })

  it('reads the same message out again, as a change of the region', async () => {
    const { message, announce } = await freshAnnouncer()
    announce('Card 2 of 4: Hammer Time.')
    vi.advanceTimersByTime(60)
    announce('Card 2 of 4: Hammer Time.')
    expect(message.value).toBe('')
    vi.advanceTimersByTime(60)
    expect(message.value).toBe('Card 2 of 4: Hammer Time.')
  })

  it('reads out messages that come together as one, in order, losing none', async () => {
    const { message, announce } = await freshAnnouncer()
    announce('Kor Firewalker: 1 of 2 coming in.')
    vi.advanceTimersByTime(16)
    announce('Very long text: shorten the notes to print it larger.')
    vi.advanceTimersByTime(60)
    expect(message.value).toBe(
      'Kor Firewalker: 1 of 2 coming in. Very long text: shorten the notes to print it larger.',
    )

    announce('Last change undone.')
    vi.advanceTimersByTime(60)
    expect(message.value).toBe('Last change undone.')
  })
})
