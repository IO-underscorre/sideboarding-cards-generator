import { describe, expect, it } from 'vitest'
import { CARD_H, CARD_W } from '../geometry'
import { PAPERS, PAPER_NAMES, maxCards, sheetLayout, type Paper } from '../paper'

describe('sheetLayout', () => {
  it.each<[Paper, number, number, 'portrait' | 'landscape']>([
    ['a4', 3, 3, 'portrait'],
    ['a3', 6, 3, 'landscape'],
    ['a5', 2, 2, 'portrait'],
    ['letter', 3, 3, 'portrait'],
    ['legal', 5, 2, 'landscape'],
    ['tabloid', 6, 3, 'landscape'],
    ['card', 1, 1, 'portrait'],
  ])('fills %s with %i × %i cards, %s', (paper, cols, rows, orientation) => {
    const layout = sheetLayout(paper)
    expect([layout.cols, layout.rows]).toEqual([cols, rows])
    expect(layout.w > layout.h).toBe(orientation === 'landscape')
    expect(maxCards(paper)).toBe(cols * rows)
  })

  it('keeps every grid inside the margins, with room for the crop marks', () => {
    for (const paper of PAPER_NAMES) {
      const { w, h, cols, rows, guides } = sheetLayout(paper)
      const margin = PAPERS[paper].margin
      expect(cols * CARD_W).toBeLessThanOrEqual(w - 2 * margin + 1e-6)
      expect(rows * CARD_H).toBeLessThanOrEqual(h - 2 * margin + 1e-6)
      // Crop marks reach 7 mm out from the grid.
      if (guides) expect(Math.min(w - cols * CARD_W, h - rows * CARD_H) / 2).toBeGreaterThan(7)
    }
  })

  it('makes the card-sized page the card itself, with no room for guides', () => {
    expect(sheetLayout('card')).toEqual({ w: CARD_W, h: CARD_H, cols: 1, rows: 1, guides: false })
  })

  it.each<[Paper, number, number, number]>([
    ['a4', 1, 1, 1],
    ['a4', 2, 2, 1],
    ['a4', 4, 2, 2],
    ['a4', 5, 3, 2],
    ['a4', 6, 3, 2],
    ['a4', 7, 3, 3],
    ['a3', 10, 5, 2],
    ['a3', 9, 3, 3],
  ])('lays %s out with %i cards as the smallest, squarest grid: %i × %i', (paper, n, c, r) => {
    const layout = sheetLayout(paper, n)
    expect([layout.cols, layout.rows]).toEqual([c, r])
    // The paper stays turned as for a full page.
    expect(layout.w).toBe(sheetLayout(paper).w)
  })

  it('holds no more cards than the paper has room for, and at least one', () => {
    expect(sheetLayout('a4', 50)).toMatchObject({ cols: 3, rows: 3 })
    expect(sheetLayout('a4', 0)).toMatchObject({ cols: 1, rows: 1 })
  })
})
