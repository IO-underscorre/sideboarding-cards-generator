import { describe, expect, it } from 'vitest'
import { getBalance } from '../balance'
import { maxCopies, totalQty } from '../cards'
import { parseDeckList } from '../decklist'
import { createDeck, createMatchup, createSampleDeck, setSampleNotes } from '../factory'
import { idsIn } from '../normalize'

const notes = { murktide: 'a', hammer: 'b', livingEnd: 'c', amulet: 'd' }

describe('createDeck', () => {
  it('starts with one empty matchup', () => {
    const deck = createDeck('Burn')
    expect(deck).toMatchObject({ name: 'Burn', list: '', border: 'black' })
    expect(deck.matchups).toHaveLength(1)
    expect(deck.matchups[0]).toMatchObject({ name: '', ins: [], outs: [] })
  })
})

describe('createSampleDeck', () => {
  const deck = createSampleDeck(notes)
  const { main, side } = parseDeckList(deck.list)

  it('has a legal 60-card main deck and 15-card sideboard', () => {
    expect(totalQty(main)).toBe(60)
    expect(totalQty(side)).toBe(15)
  })

  it('only plans cards from its own list, within the copies it has', () => {
    for (const m of deck.matchups) {
      for (const card of m.ins) {
        expect(
          side.map((c) => c.name),
          m.name,
        ).toContain(card.name)
        expect(card.qty, `${m.name}: ${card.name}`).toBeLessThanOrEqual(maxCopies(side, card.name))
      }
      for (const card of m.outs) {
        expect(
          main.map((c) => c.name),
          m.name,
        ).toContain(card.name)
        expect(card.qty, `${m.name}: ${card.name}`).toBeLessThanOrEqual(maxCopies(main, card.name))
      }
    }
  })

  it('has balanced plans with the given notes', () => {
    for (const m of deck.matchups) {
      expect(getBalance(totalQty(m.ins), totalQty(m.outs)).state, m.name).toBe('balanced')
    }
    expect(deck.matchups.map((m) => m.notes)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('gives every deck and matchup its own id', () => {
    expect(idsIn([deck]).size).toBe(1 + deck.matchups.length)
  })

  it('gives every sample its own colours, so editing one leaves the next alone', () => {
    const other = createSampleDeck(notes)
    other.matchups[0]?.colors.push('G')
    expect(deck.matchups[0]?.colors).toEqual(['U', 'R'])
  })
})

describe('setSampleNotes', () => {
  it('rewrites the notes of the sample’s matchups, and of no other', () => {
    const deck = createSampleDeck(notes)
    deck.matchups.push(createMatchup({ name: 'Tron', notes: 'mine' }))
    setSampleNotes(deck, { murktide: 'w', hammer: 'x', livingEnd: 'y', amulet: 'z' })
    expect(deck.matchups.map((m) => m.notes)).toEqual(['w', 'x', 'y', 'z', 'mine'])
  })
})
