import { describe, expect, it } from 'vitest'
import { createDeck, createMatchup } from '@/domain/factory'
import type { CardEntry, Deck, Matchup } from '@/domain/types'
import {
  MAX_SIZE,
  MIN_SIZE,
  cardNumber,
  layoutBody,
  layoutIndex,
  type BodyLayout,
  type LayoutOp,
} from '../layout'
import { Painter } from '../painter'

/** The text box of a card without an image, in mm (see drawCard). */
const BOX = { width: 48.4, height: 59.6 }

/** A painter whose text is half as wide as the font size per character, so widths are exact. */
function fakePainter(): Painter {
  const ctx = {
    font: '',
    measureText(text: string) {
      const size = Number(/([\d.]+)px/.exec(this.font)?.[1] ?? 0)
      return { width: text.length * size * 0.5 }
    },
  }
  return new Painter(ctx as unknown as CanvasRenderingContext2D, 10)
}

const cards = (prefix: string, count: number): CardEntry[] =>
  Array.from({ length: count }, (_, i) => ({ name: `${prefix} ${i + 1}`, qty: 1 }))

function deckFor(m: Matchup): Deck {
  const deck = createDeck('Burn')
  const list = (entries: CardEntry[]) => entries.map((c) => `${c.qty} ${c.name}`).join('\n')
  deck.list = `${list(m.outs)}\n\nSideboard\n${list(m.ins)}`
  deck.matchups = [m]
  return deck
}

function layout(m: Matchup, height = BOX.height): BodyLayout {
  return layoutBody(fakePainter(), deckFor(m), m, BOX.width, height, 'none')
}

const texts = (body: BodyLayout) => body.ops.flatMap((op) => (op.kind === 'text' ? [op.text] : []))

type Heading = Extract<LayoutOp, { kind: 'heading' }>

const headings = (body: BodyLayout) => body.ops.filter((op): op is Heading => op.kind === 'heading')

describe('layoutBody', () => {
  it('uses the largest text for a short plan', () => {
    const body = layout(createMatchup({ ins: cards('In', 2), outs: cards('Out', 2) }))
    expect(body.size).toBe(MAX_SIZE)
    expect(body.overflow).toBe(false)
    expect(body.height).toBeLessThanOrEqual(BOX.height)
  })

  it('shrinks the text until a longer plan fits', () => {
    const body = layout(
      createMatchup({ ins: cards('In', 6), outs: cards('Out', 6), notes: 'Go wide. '.repeat(20) }),
    )
    expect(body.size).toBeLessThan(MAX_SIZE)
    expect(body.size).toBeGreaterThan(MIN_SIZE)
    expect(body.height).toBeLessThanOrEqual(BOX.height)
    expect(body.overflow).toBe(false)
  })

  it('puts IN and OUT side by side when one column would make the text too small', () => {
    const body = layout(createMatchup({ ins: cards('In', 15), outs: cards('Out', 15) }))
    const [ins, outs] = headings(body)
    expect(ins?.x).toBe(0)
    expect(outs?.x).toBeGreaterThan(0)
    expect(outs?.y).toBe(ins?.y)
  })

  it('reports overflow when the plan does not fit even at the smallest size', () => {
    const body = layout(createMatchup({ notes: 'Too long. '.repeat(400) }), 20)
    expect(body.overflow).toBe(true)
    expect(body.size).toBe(MIN_SIZE)
  })

  it('keeps a half of a split card in one column, even when two would allow larger text', () => {
    const m = createMatchup({ ins: cards('In', 15), outs: cards('Out', 15) })
    const half = layoutBody(fakePainter(), deckFor(m), m, BOX.width, BOX.height, 'none', true)
    const [ins, outs] = headings(half)
    expect(outs?.x).toBe(ins?.x)
    expect(outs?.y).toBeGreaterThan(ins?.y ?? 0)
    const long = createMatchup({ notes: 'Too long. '.repeat(400) })
    const tooLong = layoutBody(fakePainter(), deckFor(long), long, BOX.width, 20, 'none', true)
    expect(tooLong.overflow).toBe(true)
    expect(tooLong.size).toBe(MIN_SIZE)
    expect(headings(tooLong).map((h) => h.x)).toEqual([0, 0])
  })

  it('lists cards in deck list order, writes "none" for an empty side, then the notes', () => {
    const m = createMatchup({
      ins: [
        { name: 'Second', qty: 1 },
        { name: 'First', qty: 2 },
      ],
      notes: 'Keep two lands.',
    })
    const deck = createDeck('Burn')
    deck.list = 'Sideboard\n2 First\n1 Second'
    const body = layoutBody(fakePainter(), deck, m, BOX.width, BOX.height, 'none')
    expect(texts(body)).toEqual(['2', 'First', '1', 'Second', 'none', 'Keep two lands.'])
    expect(headings(body).map((h) => [h.side, h.count])).toEqual([
      ['in', 3],
      ['out', 0],
    ])
  })
})

describe('cardNumber', () => {
  it('pads to two digits, or to as many as the total has', () => {
    expect(cardNumber(3, 4)).toBe('03')
    expect(cardNumber(12, 12)).toBe('12')
    expect(cardNumber(7, 120)).toBe('007')
  })
})

describe('layoutIndex', () => {
  type Pips = Extract<LayoutOp, { kind: 'pips' }>

  function deckOf(matchups: Matchup[]): Deck {
    const deck = createDeck('Burn')
    deck.matchups = matchups
    return deck
  }

  const index = (deck: Deck, height = BOX.height) =>
    layoutIndex(fakePainter(), deck, BOX.width, height, 'Opponent')

  const pips = (body: BodyLayout) => body.ops.filter((op): op is Pips => op.kind === 'pips')

  it('lists every matchup in order with its number, "Opponent" for one with no name', () => {
    const body = index(
      deckOf([
        createMatchup({ name: 'Izzet Murktide' }),
        createMatchup({ name: '' }),
        createMatchup({ name: 'Tron' }),
      ]),
    )
    expect(texts(body)).toEqual(['01', 'Izzet Murktide', '02', 'Opponent', '03', 'Tron'])
    expect(body.size).toBe(MAX_SIZE)
    expect(body.overflow).toBe(false)
  })

  it('gives each face of a card its line and colours, the number once, aligned', () => {
    const body = index(
      deckOf([
        createMatchup({ name: 'Tron', pair: 'dfc' }),
        createMatchup({ name: 'Tron' }),
        createMatchup({ name: 'Wear', colors: ['R'], pair: 'dfc' }),
        createMatchup({ name: 'Tear', colors: ['W'] }),
        createMatchup({ name: 'Jund' }),
      ]),
    )
    // Two faces with the same name and colours take one line.
    expect(texts(body)).toEqual(['01', 'Tron', '02', 'Wear', 'Tear', '03', 'Jund'])
    expect(pips(body).map((op) => op.colors)).toEqual([['R'], ['W']])
    // The back has no number of its own: its name starts where the front's does.
    const at = (text: string) =>
      body.ops.find((op) => op.kind === 'text' && op.text === text) as { x: number } | undefined
    expect(at('Tear')?.x).toBe(at('Wear')?.x)
  })

  it('shows the colours as pips in mana order, at the right edge, none for colourless', () => {
    const body = index(
      deckOf([
        createMatchup({ name: 'Boros', colors: ['W', 'R'] }),
        createMatchup({ name: 'Tron' }),
      ]),
    )
    const [boros, ...others] = pips(body)
    expect(boros?.colors).toEqual(['R', 'W'])
    expect(boros?.x).toBe(BOX.width)
    expect(others).toEqual([])
  })

  it('puts the second half of a long list in a second column', () => {
    const deck = deckOf(
      Array.from({ length: 40 }, (_, i) => createMatchup({ name: `Deck ${i + 1}` })),
    )
    const body = index(deck)
    const numbers = body.ops.filter(
      (op): op is Extract<LayoutOp, { kind: 'text' }> =>
        op.kind === 'text' && /^\d+$/.test(op.text),
    )
    expect(numbers.find((op) => op.text === '20')?.x).toBe(0)
    expect(numbers.find((op) => op.text === '21')?.x).toBeGreaterThan(0)
    expect(body.height).toBeLessThanOrEqual(BOX.height)
    expect(body.overflow).toBe(false)
  })

  it('keeps the back of a card in the column of its front', () => {
    const deck = deckOf(
      Array.from({ length: 40 }, (_, i) =>
        createMatchup({ name: `Deck ${i + 1}`, pair: i === 19 ? 'dfc' : null }),
      ),
    )
    const body = index(deck)
    const at = (text: string) =>
      body.ops.find((op) => op.kind === 'text' && op.text === text) as { x: number } | undefined
    // Deck 20 and Deck 21 share card 20, which ends the first column.
    expect(at('Deck 21')?.x).toBe(at('Deck 20')?.x)
    expect(at('Deck 22')?.x).toBeGreaterThan(at('Deck 20')?.x ?? 0)
  })

  it('reports overflow when the list does not fit even at the smallest size', () => {
    const deck = deckOf(Array.from({ length: 80 }, () => createMatchup({ name: 'Deck' })))
    const body = index(deck, 20)
    expect(body.overflow).toBe(true)
    expect(body.size).toBe(MIN_SIZE)
  })
})

describe('Painter.wrap', () => {
  /** 10 px per mm and characters half the size wide: each character of this font is 1 mm. */
  const font = '500 20px serif'

  it('breaks lines at spaces, as late as the width allows', () => {
    expect(fakePainter().wrap('aa bb cc dd', font, 5)).toEqual(['aa bb', 'cc dd'])
  })

  it('never breaks at a no-break space, which French puts before a colon', () => {
    expect(fakePainter().wrap('aa bb\u00a0: cc', font, 5)).toEqual(['aa', 'bb\u00a0:', 'cc'])
    expect(fakePainter().wrap('aa bb\u202f? cc', font, 5)).toEqual(['aa', 'bb\u202f?', 'cc'])
  })
})
