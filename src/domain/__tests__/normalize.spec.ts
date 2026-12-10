import { describe, expect, it } from 'vitest'
import { createDeck, createMatchup } from '../factory'
import { claimIds, idsIn, normalizeDeck } from '../normalize'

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
          showSubtitle: false,
          ins: [{ name: 'Duress', qty: 2 }],
          outs: [],
          notes: '',
          showNotes: true,
          art: '',
          updatedAt: 1,
          pair: 'split',
        },
        {
          id: 'match00002',
          name: 'Tron',
          colors: ['G'],
          subtitle: 'On the draw',
          showSubtitle: true,
          ins: [],
          outs: [],
          notes: '',
          showNotes: true,
          art: '',
          updatedAt: 1,
          pair: null,
        },
      ],
    }
    expect(normalizeDeck(v2)).toEqual(v2)
  })

  it('reads data from before two-faced cards as single cards', () => {
    const deck = normalizeDeck({ matchups: [{ name: 'Tron' }, { name: 'Jund' }] })
    expect(deck.matchups.map((m) => m.pair)).toEqual([null, null])
  })

  it('drops unknown layouts and pairs that join nothing', () => {
    const deck = normalizeDeck({
      matchups: [
        { name: 'Tron', pair: 'flip' },
        { name: 'Jund', pair: 'dfc' },
        { name: 'Elves', pair: 'split' },
        // Dropped: it leaves the pair before it with no second face.
        null,
      ],
    })
    expect(deck.matchups.map((m) => m.pair)).toEqual([null, 'dfc', null])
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

  it('shows the subtitle and the notes unless they were turned off', () => {
    const deck = normalizeDeck({
      matchups: [{ name: 'Old' }, { name: 'Bare', showSubtitle: false, showNotes: false }],
    })
    expect(deck.matchups[0]).toMatchObject({ showSubtitle: true, showNotes: true })
    expect(deck.matchups[1]).toMatchObject({ showSubtitle: false, showNotes: false })
  })

  it('merges a card listed twice and drops cards with no copies', () => {
    const deck = normalizeDeck({
      matchups: [
        {
          ins: [
            { name: 'Duress', qty: 2 },
            { name: 'duress', qty: 1 },
            { name: 'Thoughtseize', qty: 0 },
            { name: 'Mindbreak Trap', qty: -1 },
            { name: 'Cling to Dust' },
          ],
        },
      ],
    })
    expect(deck.matchups[0]?.ins).toEqual([
      { name: 'Duress', qty: 3 },
      { name: 'Cling to Dust', qty: 1 },
    ])
  })

  it('gives duplicate matchup ids a fresh id', () => {
    const deck = normalizeDeck({ matchups: [{ id: 'same0001' }, { id: 'same0001' }] })
    const [a, b] = deck.matchups
    expect(a?.id).toBe('same0001')
    expect(b?.id).not.toBe('same0001')
  })

  it('keeps ids unique across decks read with the same set', () => {
    const raw = { id: 'deck0001', matchups: [{ id: 'match001' }] }
    const taken = new Set<string>()
    const first = normalizeDeck(raw, taken)
    const second = normalizeDeck(raw, taken)
    expect(first.id).toBe('deck0001')
    expect(first.matchups[0]?.id).toBe('match001')
    expect(second.id).not.toBe('deck0001')
    expect(second.matchups[0]?.id).not.toBe('match001')
  })

  it('turns anything that is not an object into an empty deck', () => {
    expect(normalizeDeck(null)).toMatchObject({ name: '', list: '', matchups: [] })
  })
})

describe('claimIds', () => {
  it('renames only the decks and matchups whose ids are taken', () => {
    const existing = createDeck('Burn')
    const fresh = createDeck('Tron')
    const copy: typeof existing = JSON.parse(JSON.stringify(existing))
    const freshIds = [...idsIn([fresh])]
    const taken = idsIn([existing])
    claimIds([fresh, copy], taken)

    expect([...idsIn([fresh])]).toEqual(freshIds)
    expect(copy.id).not.toBe(existing.id)
    expect(copy.matchups[0]?.id).not.toBe(existing.matchups[0]?.id)
    expect(taken).toEqual(idsIn([existing, fresh, copy]))
  })

  it('also separates repeats within the decks being claimed', () => {
    const deck = createDeck('Burn')
    deck.matchups.push({ ...createMatchup(), id: deck.matchups[0]?.id ?? '' })
    claimIds([deck], new Set())
    expect(new Set(deck.matchups.map((m) => m.id)).size).toBe(2)
  })
})
