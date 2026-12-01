import { describe, expect, it } from 'vitest'
import { createDeck, createMatchup } from '@/domain/factory'
import type { CardEntry, Deck, Matchup } from '@/domain/types'
import { MAX_SIZE, MIN_SIZE, layoutBody, type BodyLayout, type LayoutOp } from '../layout'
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
