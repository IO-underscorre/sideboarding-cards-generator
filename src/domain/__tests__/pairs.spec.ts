import { describe, expect, it } from 'vitest'
import { createMatchup } from '../factory'
import {
  cardAt,
  cardNumbers,
  cardSpans,
  fixPairs,
  listedFaces,
  sideOf,
  sideOfNumber,
} from '../pairs'
import type { Color, PairLayout } from '../types'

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
    expect(cardNumbers(deckOf(null, 'dfc', null, 'split', null))).toEqual([
      { position: 1, total: 3, face: null, layout: null },
      { position: 2, total: 3, face: 'first', layout: 'dfc' },
      { position: 2, total: 3, face: 'second', layout: 'dfc' },
      { position: 3, total: 3, face: 'first', layout: 'split' },
      { position: 3, total: 3, face: 'second', layout: 'split' },
    ])
  })
})

describe('sideOf', () => {
  it('puts the faces of a double-faced card front and back, of a split card left and right', () => {
    expect([sideOf('first', 'dfc'), sideOf('second', 'dfc')]).toEqual(['front', 'back'])
    expect([sideOf('first', 'split'), sideOf('second', 'split')]).toEqual(['left', 'right'])
  })

  it('finds the side of a numbered matchup, none on a single card', () => {
    const numbers = cardNumbers(deckOf(null, 'split', null))
    expect(numbers.map(sideOfNumber)).toEqual([null, 'left', 'right'])
  })
})

describe('listedFaces', () => {
  const face = (name: string, colors: Color[] = []) => createMatchup({ name, colors })

  it('lists both faces of a card', () => {
    const faces = [face('Wear', ['R']), face('Tear', ['W'])]
    expect(listedFaces(faces)).toEqual(faces)
  })

  it('lists once two faces with the same name and colours', () => {
    const [play, draw] = [face('Izzet Murktide', ['U', 'R']), face(' izzet murktide ', ['U', 'R'])]
    expect(listedFaces([play, draw])).toEqual([play])
  })

  it('lists both faces with the same name but other colours', () => {
    const faces = [face('Rhinos', ['G', 'U']), face('Rhinos', ['G', 'U', 'R'])]
    expect(listedFaces(faces)).toEqual(faces)
  })

  it('lists the one face of a single card', () => {
    const tron = face('Tron')
    expect(listedFaces([tron])).toEqual([tron])
  })
})

describe('fixPairs', () => {
  it('clears the flags that join nothing: on the last matchup and on second faces', () => {
    const matchups = deckOf('dfc', 'split', 'dfc', null, 'split')
    fixPairs(matchups)
    expect(matchups.map((m) => m.pair)).toEqual(['dfc', null, 'dfc', null, null])
  })
})
