import { describe, expect, it } from 'vitest'
import { getBalance } from '../balance'
import { maxCopies, totalQty } from '../cards'
import { parseDeckList } from '../decklist'
import {
  SAMPLE_KEYS,
  createDeck,
  createMatchup,
  createSampleDeck,
  setSampleTexts,
  type SampleTexts,
} from '../factory'
import { idsIn } from '../normalize'
import { cardSpans, fixPairs } from '../pairs'

/** Texts that say whose they are: "prowess subtitle", "prowess notes"… with a `tag` in front. */
const texts = (tag = ''): SampleTexts =>
  Object.fromEntries(
    SAMPLE_KEYS.map((k) => [k, { subtitle: `${tag}${k} subtitle`, notes: `${tag}${k} notes` }]),
  ) as SampleTexts

describe('createDeck', () => {
  it('starts with one empty matchup', () => {
    const deck = createDeck('Burn')
    expect(deck).toMatchObject({ name: 'Burn', list: '', border: 'black' })
    expect(deck.matchups).toHaveLength(1)
    expect(deck.matchups[0]).toMatchObject({ name: '', ins: [], outs: [] })
  })
})

describe('createSampleDeck', () => {
  const deck = createSampleDeck(texts())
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

  it('has balanced plans with the given subtitles and notes', () => {
    for (const m of deck.matchups) {
      expect(getBalance(totalQty(m.ins), totalQty(m.outs)).state, m.name).toBe('balanced')
    }
    expect(deck.matchups.map((m) => m.subtitle)).toEqual(SAMPLE_KEYS.map((k) => `${k} subtitle`))
    expect(deck.matchups.map((m) => m.notes)).toEqual(SAMPLE_KEYS.map((k) => `${k} notes`))
  })

  it('shows a double-faced card and a split card among its matchups', () => {
    const pairs = [null, 'dfc', null, null, null, 'split', null]
    expect(deck.matchups.map((m) => m.pair)).toEqual(pairs)
    // Nothing for fixPairs to clear, and five cards to print.
    const fixed = structuredClone(deck.matchups)
    fixPairs(fixed)
    expect(fixed.map((m) => m.pair)).toEqual(pairs)
    expect(cardSpans(deck.matchups)).toHaveLength(5)
  })

  it('gives every deck and matchup its own id', () => {
    expect(idsIn([deck]).size).toBe(1 + deck.matchups.length)
  })

  it('gives every sample its own colours, so editing one leaves the next alone', () => {
    const other = createSampleDeck(texts())
    other.matchups[0]?.colors.push('G')
    expect(deck.matchups[0]?.colors).toEqual(['U', 'R'])
  })
})

describe('setSampleTexts', () => {
  it('rewrites the subtitles and notes of the sample’s matchups, and of no other', () => {
    const deck = createSampleDeck(texts())
    deck.matchups.push(createMatchup({ name: 'Tron', subtitle: 'my line', notes: 'mine' }))
    setSampleTexts(deck, texts('new '))
    expect(deck.matchups.map((m) => m.notes)).toEqual([
      ...SAMPLE_KEYS.map((k) => `new ${k} notes`),
      'mine',
    ])
    expect(deck.matchups.at(-1)?.subtitle).toBe('my line')
    expect(deck.matchups[1]?.subtitle).toBe('new energyPlay subtitle')
  })
})
