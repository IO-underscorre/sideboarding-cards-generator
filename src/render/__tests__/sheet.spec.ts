import { describe, expect, it } from 'vitest'
import { createMatchup } from '@/domain/factory'
import { CARD_H, CARD_W } from '../geometry'
import { sheetLayout } from '../paper'
import {
  DEFAULT_SHEET,
  effectiveBacks,
  normalizeSheet,
  planSheet,
  printCards,
  type GuideLine,
  type PrintCard,
  type SheetOptions,
  type SheetPage,
} from '../sheet'

const options = (more: Partial<SheetOptions> = {}): SheetOptions => ({ ...DEFAULT_SHEET, ...more })

/** Single cards numbered from `from`. */
const singles = (n: number, from = 0): PrintCard[] =>
  Array.from({ length: n }, (_, i) => ({ front: from + i, back: null }))

/** The faces on each page, by number, in the order they are placed. */
const faces = (pages: SheetPage[]) => pages.map((p) => p.cards.map((c) => c.image))

/** The column of a placed face on an A4 page of 3 × 3 cards. */
const column = (page: SheetPage | undefined, image: number) => {
  const card = page?.cards.find((c) => c.image === image)
  return card ? Math.round((card.x - (210 - 3 * CARD_W) / 2) / CARD_W) : -1
}

const folds = (page: SheetPage | undefined): GuideLine[] => page?.lines.filter((l) => l.fold) ?? []

describe('printCards', () => {
  it('numbers the faces in deck order, after the index card, a card with two faces once', () => {
    const matchups = [
      createMatchup({ name: 'Tron', pair: 'dfc' }),
      createMatchup({ name: 'Tron' }),
      createMatchup({ name: 'Jund' }),
    ]
    expect(printCards(matchups, false)).toEqual([
      { front: 0, back: 1 },
      { front: 2, back: null },
    ])
    expect(printCards(matchups, true)).toEqual([
      { front: 0, back: null },
      { front: 1, back: 2 },
      { front: 3, back: null },
    ])
  })

  it('prints a split card as one face, which shows both halves', () => {
    const matchups = [
      createMatchup({ name: 'Wear', pair: 'split' }),
      createMatchup({ name: 'Tear' }),
      createMatchup({ name: 'Jund' }),
    ]
    expect(printCards(matchups, false)).toEqual([
      { front: 0, back: null },
      { front: 2, back: null },
    ])
  })
})

describe('planSheet', () => {
  it('fills the pages in order, nine cards to an A4 page', () => {
    expect(faces(planSheet(singles(11), options()))).toEqual([
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
      [9, 10],
    ])
  })

  it('puts a back next to its front, never on the next page', () => {
    const cards = [...singles(8), { front: 8, back: 9 }, { front: 10, back: null }]
    // Card 9 would end the first page without its back: the place stays empty.
    expect(faces(planSheet(cards, options()))).toEqual([
      [0, 1, 2, 3, 4, 5, 6, 7],
      [8, 9, 10],
    ])
  })

  it('puts each back behind its front on the next page, mirrored, for double-sided printing', () => {
    const cards = [{ front: 0, back: 1 }, ...singles(2, 2), { front: 4, back: 5 }]
    const pages = planSheet(cards, options({ backs: 'duplex' }))
    expect(pages.map((p) => p.back)).toEqual([false, true])
    expect(faces(pages)).toEqual([
      [0, 2, 3, 4],
      [1, 5],
    ])
    // Front 0 is first in the first row; turned over, its back is last in that row.
    expect(column(pages[0], 0)).toBe(0)
    expect(column(pages[1], 1)).toBe(2)
    // Front 4 starts the second row, its back ends it.
    expect(column(pages[0], 4)).toBe(0)
    expect(column(pages[1], 5)).toBe(2)
    expect(pages[1]?.lines).toEqual([])
  })

  it('moves the backs on the back of the sheet by the offset', () => {
    const cards: PrintCard[] = [{ front: 0, back: 1 }]
    const still = planSheet(cards, options({ backs: 'duplex' }))[1]?.cards[0]
    const moved = planSheet(cards, options({ backs: 'duplex', offset: { x: 1.5, y: -2 } }))[1]
      ?.cards[0]
    expect((moved?.x ?? 0) - (still?.x ?? 0)).toBeCloseTo(1.5)
    expect((moved?.y ?? 0) - (still?.y ?? 0)).toBeCloseTo(-2)
  })

  it('gives every page of fronts its back, when only some cards have one', () => {
    const cards = [...singles(9), { front: 9, back: 10 }]
    const pages = planSheet(cards, options({ backs: 'duplex' }))
    expect(pages.map((p) => [p.back, p.cards.length])).toEqual([
      [false, 9],
      [true, 0],
      [false, 1],
      [true, 1],
    ])
  })

  it('prints a deck with no double-faced cards the same way, whatever the backs', () => {
    const plain = planSheet(singles(4), options())
    expect(planSheet(singles(4), options({ backs: 'duplex' }))).toEqual(plain)
    expect(planSheet(singles(4), options({ backs: 'fold' }))).toEqual(plain)
  })

  it('joins each back to its front to fold, on pages of their own after the single cards', () => {
    const cards = [{ front: 0, back: 1 }, ...singles(2, 2), { front: 4, back: 5 }]
    const pages = planSheet(cards, options({ backs: 'fold' }))
    expect(faces(pages)).toEqual([
      [2, 3],
      [0, 1, 4, 5],
    ])
    const [front, back] = pages[1]?.cards ?? []
    expect(back?.x).toBeCloseTo((front?.x ?? 0) + CARD_W)
    expect(back?.y).toBe(front?.y)
    // A4 turned landscape holds two pairs in a row, two rows.
    expect(pages[1]?.w).toBe(297)
  })

  it('marks the fold between the faces with dashed guides', () => {
    const cards: PrintCard[] = [{ front: 0, back: 1 }]
    const marks = planSheet(cards, options({ backs: 'fold' }))[0]
    // Above and below the one pair: one crop mark each, on the fold.
    expect(folds(marks)).toHaveLength(2)
    expect(folds(marks).every((l) => l.x1 === l.x2)).toBe(true)

    const outlines = planSheet(cards, options({ backs: 'fold', guides: 'outlines' }))[0]
    expect(folds(outlines)).toEqual([
      expect.objectContaining({ y2: (outlines?.cards[0]?.y ?? 0) + CARD_H }),
    ])
    expect(planSheet(cards, options({ backs: 'fold', guides: 'none' }))[0]?.lines).toEqual([])
  })

  it('puts the backs next to the fronts on a page as big as the card, which can’t fold', () => {
    expect(effectiveBacks('fold', 'card')).toBe('beside')
    expect(effectiveBacks('fold', 'a5')).toBe('fold')
    const pages = planSheet([{ front: 0, back: 1 }], options({ paper: 'card', backs: 'fold' }))
    expect(faces(pages)).toEqual([[0], [1]])
  })
})

describe('cutting guides', () => {
  const lines = (guides: SheetOptions['guides']) => planSheet(singles(1), options({ guides }))[0]
  const { w, h } = sheetLayout('a4')

  it('draws crop marks that stop short of the paper’s edge', () => {
    const marks = lines('marks')?.lines ?? []
    expect(marks.length).toBeGreaterThan(0)
    expect(marks.every((l) => l.y2 > 0 && l.y2 < h && l.x2 > 0 && l.x2 < w)).toBe(true)
  })

  it('runs lines on to the edge of the paper', () => {
    const toEdge = lines('lines')?.lines ?? []
    expect(toEdge.some((l) => l.y2 === 0)).toBe(true)
    expect(toEdge.some((l) => l.y2 === h)).toBe(true)
  })

  it('outlines every card', () => {
    expect(lines('outlines')?.lines).toHaveLength(4)
  })

  it('draws nothing when there are no guides, or no room for them', () => {
    expect(lines('none')?.lines).toEqual([])
    expect(planSheet(singles(1), options({ paper: 'card' }))[0]?.lines).toEqual([])
  })
})

describe('normalizeSheet', () => {
  it('keeps valid choices', () => {
    const saved: SheetOptions = {
      paper: 'letter',
      cards: 4,
      guides: 'outlines',
      index: true,
      backs: 'duplex',
      offset: { x: -1.5, y: 0.5 },
    }
    expect(normalizeSheet(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  })

  it('starts from the defaults, and replaces what is no longer valid', () => {
    expect(normalizeSheet(null)).toEqual(DEFAULT_SHEET)
    expect(
      normalizeSheet({
        paper: 'b5',
        cards: -2,
        guides: 7,
        index: 'yes',
        backs: 'glue',
        offset: { x: 12, y: 'a' },
      }),
    ).toEqual({ ...DEFAULT_SHEET, offset: { x: 5, y: 0 } })
  })
})
