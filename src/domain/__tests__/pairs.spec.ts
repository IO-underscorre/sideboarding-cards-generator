import { describe, expect, it } from 'vitest'
import { createMatchup } from '../factory'
import { cardAt, cardName, cardNumbers, cardSpans, fixPairs } from '../pairs'
import type { PairLayout } from '../types'

/** One matchup per entry, named by its index, with the given pair flags. */
const deckOf = (...pairs: (PairLayout | null)[]) =>
  pairs.map((pair, i) => createMatchup({ name: String(i), pair }))

describe('cardSpans', () => {
  it('puts every matchup on a card of its own when none is paired', () => {
    expect(cardSpans(deckOf(null, null))).toEqual([
      { start: 0, size: 1, layout: null },
      { start: 1, size: 1, layout: null },
    ])
  })

  it('joins a paired matchup with the next one', () => {
    expect(cardSpans(deckOf(null, 'dfc', null, 'split', null))).toEqual([
      { start: 0, size: 1, layout: null },
      { start: 1, size: 2, layout: 'dfc' },
      { start: 3, size: 2, layout: 'split' },
    ])
  })

  it('never joins more than two matchups, nor the last one with nothing', () => {
    expect(cardSpans(deckOf('dfc', 'split', 'split'))).toEqual([
      { start: 0, size: 2, layout: 'dfc' },
      { start: 2, size: 1, layout: null },
    ])
  })

  it('has no cards for no matchups', () => {
    expect(cardSpans([])).toEqual([])
  })
})

describe('cardAt', () => {
  it('finds the card of either face', () => {
    const matchups = deckOf(null, 'split', null)
    expect(cardAt(matchups, 0)).toEqual({ start: 0, size: 1, layout: null })
    expect(cardAt(matchups, 1)).toEqual({ start: 1, size: 2, layout: 'split' })
    expect(cardAt(matchups, 2)).toEqual({ start: 1, size: 2, layout: 'split' })
    expect(cardAt(matchups, 3)).toBeNull()
  })
})

describe('cardNumbers', () => {
  it('numbers the cards: the two faces of one share its number', () => {
    expect(cardNumbers(deckOf(null, 'dfc', null, null))).toEqual([
      { position: 1, total: 3, face: null },
      { position: 2, total: 3, face: 'first' },
      { position: 2, total: 3, face: 'second' },
      { position: 3, total: 3, face: null },
    ])
  })
})

describe('cardName', () => {
  it('joins the names of the faces as Magic does', () => {
    expect(cardName(['Wear', 'Tear'])).toBe('Wear // Tear')
    expect(cardName(['Tron'])).toBe('Tron')
  })

  it('writes a name both faces share once', () => {
    expect(cardName(['Izzet Murktide', ' izzet murktide '])).toBe('Izzet Murktide')
  })
})

describe('fixPairs', () => {
  it('clears the flags that join nothing: on the last matchup and on second faces', () => {
    const matchups = deckOf('dfc', 'split', 'dfc', null, 'split')
    fixPairs(matchups)
    expect(matchups.map((m) => m.pair)).toEqual(['dfc', null, 'dfc', null, null])
  })
})
