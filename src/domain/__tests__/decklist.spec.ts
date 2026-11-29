import { describe, expect, it } from 'vitest'
import { deckPools, parseDeckList } from '../decklist'

describe('parseDeckList', () => {
  it('reads an Arena export with headers, set codes and collector numbers', () => {
    const list = `Deck
4 Lightning Bolt (2X2) 117
4 Goblin Guide (ZEN) 126

Sideboard
2 Rest in Peace (MKM) 32`
    expect(parseDeckList(list)).toEqual({
      main: [
        { name: 'Lightning Bolt', qty: 4 },
        { name: 'Goblin Guide', qty: 4 },
      ],
      side: [{ name: 'Rest in Peace', qty: 2 }],
    })
  })

  it('treats the first blank line after the main deck as the start of the side (MTGO)', () => {
    const list = `4 Lightning Bolt
20 Mountain

3 Path to Exile`
    const { main, side } = parseDeckList(list)
    expect(main.map((c) => c.name)).toEqual(['Lightning Bolt', 'Mountain'])
    expect(side).toEqual([{ name: 'Path to Exile', qty: 3 }])
  })

  it('ignores blank lines inside the side once a Sideboard header was seen', () => {
    const list = `Deck
4 Lightning Bolt
Sideboard
2 Duress

2 Rest in Peace`
    expect(parseDeckList(list).side.map((c) => c.name)).toEqual(['Duress', 'Rest in Peace'])
  })

  it('accepts "SB:" prefixes, "4x" quantities, foil marks and CRLF line endings', () => {
    const list = '4x Lightning Bolt *F*\r\nSB: 2 Duress\r\n1 Mountain'
    expect(parseDeckList(list)).toEqual({
      main: [
        { name: 'Lightning Bolt', qty: 4 },
        { name: 'Mountain', qty: 1 },
      ],
      side: [{ name: 'Duress', qty: 2 }],
    })
  })

  it('merges repeated cards regardless of case and keeps the first spelling', () => {
    const { main } = parseDeckList('2 Lightning Bolt\n2 lightning bolt')
    expect(main).toEqual([{ name: 'Lightning Bolt', qty: 4 }])
  })

  it('skips lines that are not cards, such as "Name" and "About"', () => {
    const list = `About
Name Boros Burn
Deck
4 Lightning Bolt
Commander`
    expect(parseDeckList(list)).toEqual({ main: [{ name: 'Lightning Bolt', qty: 4 }], side: [] })
  })

  it('puts the companion in the side', () => {
    const list = 'Companion\n1 Lurrus of the Dream-Den\n\nDeck\n4 Lightning Bolt'
    const { main, side } = parseDeckList(list)
    expect(side).toEqual([{ name: 'Lurrus of the Dream-Den', qty: 1 }])
    expect(main).toEqual([{ name: 'Lightning Bolt', qty: 4 }])
  })

  it('returns empty pools for empty text', () => {
    expect(parseDeckList('')).toEqual({ main: [], side: [] })
  })
})

describe('deckPools', () => {
  it('returns the same object for the same list', () => {
    const list = '4 Lightning Bolt'
    expect(deckPools(list)).toBe(deckPools(list))
  })
})
