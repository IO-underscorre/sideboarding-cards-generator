import { describe, expect, it } from 'vitest'
import { normalizeDeck } from '../normalize'

describe('normalizeDeck', () => {
  it('reads the v1 format of the original app', () => {
    const v1 = {
      id: 'ab12cd34',
      name: 'Boros Burn',
      list: '4 Lightning Bolt',
      border: 'silver',
      matchups: [
        {
          name: 'Izzet Murktide',
          colors: 'RU',
          sub: 'Game 2',
          ins: [{ n: 'Path to Exile', q: 3 }],
          outs: [{ n: 'Rift Bolt', q: '2' }],
          notes: 'Watch for Ragavan',
          art: 'img00001',
          upd: 1_700_000_000_000,
        },
      ],
    }
    const deck = normalizeDeck(v1)
    expect(deck).toMatchObject({ id: 'ab12cd34', name: 'Boros Burn', border: 'silver' })
    expect(deck.matchups[0]).toMatchObject({
      name: 'Izzet Murktide',
      colors: ['U', 'R'],
      subtitle: 'Game 2',
      ins: [{ name: 'Path to Exile', qty: 3 }],
      outs: [{ name: 'Rift Bolt', qty: 2 }],
      notes: 'Watch for Ragavan',
      art: 'img00001',
      updatedAt: 1_700_000_000_000,
    })
    expect(deck.matchups[0]?.id).toMatch(/^[a-z0-9]{10}$/)
  })

  it('keeps the v2 format unchanged', () => {
    const v2 = {
      id: 'deck000001',
      name: 'Burn',
      list: '',
      border: 'white',
      matchups: [
        {
          id: 'match00001',
          name: 'Tron',
          colors: ['G'],
          subtitle: '',
          ins: [{ name: 'Duress', qty: 2 }],
          outs: [],
          notes: '',
          art: '',
          updatedAt: 1,
        },
      ],
    }
    expect(normalizeDeck(v2)).toEqual(v2)
  })

  it('fills in defaults and drops invalid data', () => {
    const deck = normalizeDeck({
      id: 'NOT VALID',
      border: 'gold',
      matchups: [null, 'x', { name: 42, ins: [{ n: '' }, { n: 'Duress', q: 500 }], art: '../x' }],
    })
    expect(deck.id).toMatch(/^[a-z0-9]{10}$/)
    expect(deck.border).toBe('black')
    expect(deck.matchups).toHaveLength(1)
    expect(deck.matchups[0]).toMatchObject({
      name: '42',
      colors: [],
      ins: [{ name: 'Duress', qty: 99 }],
      art: '',
    })
  })

  it('gives duplicate matchup ids a fresh id', () => {
    const deck = normalizeDeck({ matchups: [{ id: 'same0001' }, { id: 'same0001' }] })
    const [a, b] = deck.matchups
    expect(a?.id).toBe('same0001')
    expect(b?.id).not.toBe('same0001')
  })

  it('turns anything that is not an object into an empty deck', () => {
    expect(normalizeDeck(null)).toMatchObject({ name: '', list: '', matchups: [] })
  })
})
