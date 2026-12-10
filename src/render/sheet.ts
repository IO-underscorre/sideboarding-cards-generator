/**
 * @file The pages of the print sheet: which card goes where on every page, the backs of
 * double-faced cards, and the lines to cut and fold along. Pure geometry in mm, from the top
 * left corner of the page: the PDF (`pdf.ts`) and the preview in Print options (`preview.ts`)
 * draw the same pages.
 */
import { cardSpans } from '@/domain/pairs'
import type { Matchup } from '@/domain/types'
import { CARD_H, CARD_W } from './geometry'
import {
  DEFAULT_GUIDES,
  DEFAULT_PAPER,
  GUIDES,
  PAPER_NAMES,
  foldLayout,
  sheetLayout,
  type Guides,
  type Paper,
  type SheetLayout,
} from './paper'

/**
 * Where the back of a double-faced card goes: on a card of its own, next to the front, to cut
 * out and sleeve back to back; joined to the front, to cut out whole and fold; or on the back of
 * the sheet, behind its front, for printing double-sided.
 */
export const BACKS = ['beside', 'fold', 'duplex'] as const
/** One of the {@link BACKS}. */
export type Backs = (typeof BACKS)[number]

/** Furthest the backs printed on the back of the sheet can be moved, in mm, either way. */
export const MAX_OFFSET = 5

/** What the print sheet's PDF is made with: the choices in Print options. */
export interface SheetOptions {
  paper: Paper
  /** Cards per page; null for as many as the paper holds. Pages of cards to fold are full. */
  cards: number | null
  guides: Guides
  /** Whether the PDF starts with the index card, which lists every card by its number. */
  index: boolean
  /** Where the backs of double-faced cards go; see {@link effectiveBacks}. */
  backs: Backs
  /**
   * How far to move the backs printed on the back of the sheet, in mm, as seen on that side:
   * right and down; negative for left and up. It makes up for a printer that doesn't print the
   * two sides exactly in line. At most {@link MAX_OFFSET} either way.
   */
  offset: { x: number; y: number }
}

/** The choices a first visit starts with: A4, full pages, crop marks, backs next to fronts. */
export const DEFAULT_SHEET: SheetOptions = {
  paper: DEFAULT_PAPER,
  cards: null,
  guides: DEFAULT_GUIDES,
  index: false,
  backs: 'beside',
  offset: { x: 0, y: 0 },
}

/** A number of mm within ±{@link MAX_OFFSET}, to the nearest tenth; 0 for anything else. */
export function clampOffset(value: unknown): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.round(Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, n)) * 10) / 10
}

/**
 * Turns anything (saved settings, perhaps from an older version) into valid {@link SheetOptions},
 * keeping each choice that is still valid and the default for the others.
 */
export function normalizeSheet(raw: unknown): SheetOptions {
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  const pick = <T extends string>(list: readonly T[], value: unknown, fallback: T): T =>
    list.includes(value as T) ? (value as T) : fallback
  const cards = Number(r.cards)
  const offset = typeof r.offset === 'object' && r.offset !== null ? r.offset : {}
  return {
    paper: pick(PAPER_NAMES, r.paper, DEFAULT_SHEET.paper),
    cards: Number.isInteger(cards) && cards > 0 ? cards : null,
    guides: pick(GUIDES, r.guides, DEFAULT_SHEET.guides),
    index: r.index === true,
    backs: pick(BACKS, r.backs, DEFAULT_SHEET.backs),
    offset: {
      x: clampOffset((offset as Record<string, unknown>).x),
      y: clampOffset((offset as Record<string, unknown>).y),
    },
  }
}

/**
 * Where the backs really go on a paper: cards to fold need room for both faces side by side, so
 * on the card-sized page they go next to the fronts instead.
 */
export function effectiveBacks(backs: Backs, paper: Paper): Backs {
  return backs === 'fold' && !foldLayout(paper) ? 'beside' : backs
}

/** One printed card, by the numbers of its drawn faces: the back is null on a single card. */
export interface PrintCard {
  front: number
  back: number | null
}

/**
 * The cards of a deck as the PDF prints them, by the numbers of their faces in the deck's
 * matchups, after the index card if `index`: drawn in that order, the index card is face 0.
 * The second half of a split card is in no card: the drawing of its first half shows both.
 */
export function printCards(matchups: readonly Matchup[], index: boolean): PrintCard[] {
  const first = index ? 1 : 0
  const cards = cardSpans(matchups).map((span) => ({
    front: first + span.start,
    // A split card is one face: its drawing holds both halves.
    back: span.layout === 'dfc' ? first + span.start + 1 : null,
  }))
  return index ? [{ front: 0, back: null }, ...cards] : cards
}

/** The numbers of the faces that the cards print, front or back: the faces to draw. */
export function printedFaces(cards: readonly PrintCard[]): Set<number> {
  return new Set(cards.flatMap((c) => (c.back === null ? [c.front] : [c.front, c.back])))
}

/** A drawn card on a page: its top left corner, in mm. Cards are always CARD_W × CARD_H. */
export interface Placement {
  /** Which drawn face, as numbered in the {@link PrintCard}s. */
  image: number
  x: number
  y: number
}

/** A line to cut along, or to fold along (drawn dashed), from (x1, y1) to (x2, y2) in mm. */
export interface GuideLine {
  x1: number
  y1: number
  x2: number
  y2: number
  fold: boolean
}

/** One page of the PDF. */
export interface SheetPage {
  /** Width in mm, as printed: wider than tall when the paper lies landscape. */
  w: number
  h: number
  cards: Placement[]
  lines: GuideLine[]
  /** True for the back of a sheet printed double-sided: the backs of the page before it. */
  back: boolean
}

/** Crop marks and lines start this far outside the grid, in mm, so they never show on a card. */
const MARK_GAP = 1.5
/** Crop marks end this far outside the grid, in mm. */
const MARK_END = 7

/** A grid of cells laid out on a page, centred, each `cell` mm wide and a card high. */
interface Grid {
  layout: SheetLayout
  cell: number
  left: number
  top: number
}

const gridOf = (layout: SheetLayout, cell = CARD_W): Grid => ({
  layout,
  cell,
  left: (layout.w - layout.cols * cell) / 2,
  top: (layout.h - layout.rows * CARD_H) / 2,
})

/** The top left corner of a cell of the grid, counted along the rows from 0. */
function cellAt(grid: Grid, slot: number): { x: number; y: number } {
  return {
    x: grid.left + (slot % grid.layout.cols) * grid.cell,
    y: grid.top + Math.floor(slot / grid.layout.cols) * CARD_H,
  }
}

/**
 * The cutting guides of a page whose first `used` cells hold cards. In cells of two faces, a
 * dashed line marks the fold between them, as the guides mark the cuts.
 */
function guideLines(grid: Grid, used: number, guides: Guides): GuideLine[] {
  const { layout, cell, left, top } = grid
  if (!layout.guides || guides === 'none' || used === 0) return []
  const folds = cell > CARD_W
  const lines: GuideLine[] = []
  const line = (x1: number, y1: number, x2: number, y2: number, fold = false) =>
    lines.push({ x1, y1, x2, y2, fold })

  if (guides === 'outlines') {
    // A line around every cell, for cutting with scissors; the fold across its middle.
    for (let slot = 0; slot < used; slot++) {
      const { x, y } = cellAt(grid, slot)
      line(x, y, x + cell, y)
      line(x + cell, y, x + cell, y + CARD_H)
      line(x + cell, y + CARD_H, x, y + CARD_H)
      line(x, y + CARD_H, x, y)
      if (folds) line(x + CARD_W, y, x + CARD_W, y + CARD_H, true)
    }
    return lines
  }

  // Lines outside the grid, in line with every cell edge: short crop marks, or lines that run
  // on to the edge of the paper.
  const cols = Math.min(layout.cols, used)
  const rows = Math.ceil(used / layout.cols)
  const right = left + cols * cell
  const bottom = top + rows * CARD_H
  const toEdge = guides === 'lines'
  const above = toEdge ? 0 : top - MARK_END
  const below = toEdge ? layout.h : bottom + MARK_END
  const before = toEdge ? 0 : left - MARK_END
  const after = toEdge ? layout.w : right + MARK_END
  const vertical = (x: number, fold: boolean) => {
    line(x, top - MARK_GAP, x, above, fold)
    line(x, bottom + MARK_GAP, x, below, fold)
  }
  for (let c = 0; c <= cols; c++) vertical(left + c * cell, false)
  if (folds) for (let c = 0; c < cols; c++) vertical(left + c * cell + CARD_W, true)
  for (let r = 0; r <= rows; r++) {
    const y = top + r * CARD_H
    line(left - MARK_GAP, y, before, y)
    line(right + MARK_GAP, y, after, y)
  }
  return lines
}

/** Splits `items` into pages of `size`. */
const chunk = <T>(items: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  )

/** Pages of single cells, one face each, in order; null leaves a cell empty. */
function facePages(faces: readonly (number | null)[], grid: Grid, guides: Guides): SheetPage[] {
  const perPage = grid.layout.cols * grid.layout.rows
  return chunk(faces, perPage).map((onPage) => {
    const used = onPage.reduce<number>((last, face, slot) => (face === null ? last : slot + 1), 0)
    return {
      w: grid.layout.w,
      h: grid.layout.h,
      cards: onPage.flatMap((image, slot) =>
        image === null ? [] : [{ image, ...cellAt(grid, slot) }],
      ),
      lines: guideLines(grid, used, guides),
      back: false,
    }
  })
}

/**
 * Lays out the cards on the PDF's pages, in order. Backs of double-faced cards go as `options`
 * say (see {@link Backs}):
 * - beside: right after their front, never on the next page;
 * - fold: each card with its back on its right, on pages of their own after the other cards;
 *   folded backwards on the dashed line, the back shows the right way up;
 * - duplex: every page is followed by its back, where each back sits behind its front: mirrored
 *   left to right, for a sheet turned over on its vertical edge, and moved by `offset`.
 */
export function planSheet(cards: readonly PrintCard[], options: SheetOptions): SheetPage[] {
  const layout = sheetLayout(options.paper, options.cards ?? undefined)
  const grid = gridOf(layout)
  const perPage = layout.cols * layout.rows
  const withBack = cards.filter((c) => c.back !== null)
  const backs = withBack.length ? effectiveBacks(options.backs, options.paper) : 'beside'

  if (backs === 'fold') {
    const fold = gridOf(foldLayout(options.paper) as SheetLayout, 2 * CARD_W)
    const singles = facePages(
      cards.filter((c) => c.back === null).map((c) => c.front),
      grid,
      options.guides,
    )
    const perFoldPage = fold.layout.cols * fold.layout.rows
    const folded = chunk(withBack, perFoldPage).map((onPage): SheetPage => ({
      w: fold.layout.w,
      h: fold.layout.h,
      cards: onPage.flatMap((card, slot) => {
        const { x, y } = cellAt(fold, slot)
        return [
          { image: card.front, x, y },
          { image: card.back ?? card.front, x: x + CARD_W, y },
        ]
      }),
      lines: guideLines(fold, onPage.length, options.guides),
      back: false,
    }))
    return [...singles, ...folded]
  }

  if (backs === 'duplex') {
    const fronts = facePages(
      cards.map((c) => c.front),
      grid,
      options.guides,
    )
    return chunk(cards, perPage).flatMap((onPage, page) => {
      const front = fronts[page] as SheetPage
      const back: SheetPage = {
        w: layout.w,
        h: layout.h,
        cards: onPage.flatMap((card, slot) => {
          if (card.back === null) return []
          const col = slot % layout.cols
          const mirrored = slot - col + (layout.cols - 1 - col)
          const { x, y } = cellAt(grid, mirrored)
          return [{ image: card.back, x: x + options.offset.x, y: y + options.offset.y }]
        }),
        lines: [],
        back: true,
      }
      return [front, back]
    })
  }

  // Beside: a back follows its front, and a front never ends a page without its back.
  const faces: (number | null)[] = []
  for (const card of cards) {
    if (card.back !== null && perPage > 1 && faces.length % perPage === perPage - 1) {
      faces.push(null)
    }
    faces.push(card.front)
    if (card.back !== null) faces.push(card.back)
  }
  return facePages(faces, grid, options.guides)
}
