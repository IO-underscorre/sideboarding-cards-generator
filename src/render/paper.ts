/** @file The paper sizes the print sheet can be laid out on, and how the cards sit on them. */
import { CARD_H, CARD_W } from './geometry'

/** A paper size in mm, portrait. */
export interface PaperSize {
  w: number
  h: number
  /**
   * Space left free on every side of the grid, in mm: printers can't print to the edge of the
   * paper, and the cutting guides go there. 0 means the page is the card itself, with no guides.
   */
  margin: number
}

/** Space kept free around the grid on sheets of paper, in mm: most printers need about 4. */
export const SHEET_MARGIN = 5

/**
 * The papers on offer, in the order the print sheet lists them: A4 first, the default, then the
 * other ISO sizes, the US ones, and a page as big as the card, for print shops and card
 * printers.
 */
export const PAPERS = {
  a4: { w: 210, h: 297, margin: SHEET_MARGIN },
  a3: { w: 297, h: 420, margin: SHEET_MARGIN },
  a5: { w: 148, h: 210, margin: SHEET_MARGIN },
  /** 8.5 × 11 in. */
  letter: { w: 215.9, h: 279.4, margin: SHEET_MARGIN },
  /** 8.5 × 14 in. */
  legal: { w: 215.9, h: 355.6, margin: SHEET_MARGIN },
  /** 11 × 17 in. */
  tabloid: { w: 279.4, h: 431.8, margin: SHEET_MARGIN },
  card: { w: CARD_W, h: CARD_H, margin: 0 },
} as const satisfies Record<string, PaperSize>

/** One of the {@link PAPERS}, by name. */
export type Paper = keyof typeof PAPERS

/** Every paper, in the order of {@link PAPERS}. */
export const PAPER_NAMES = Object.keys(PAPERS) as Paper[]

/** The paper the print sheet starts on. */
export const DEFAULT_PAPER: Paper = 'a4'

/**
 * How the PDF shows where to cut: short crop marks outside the grid, lines from every card edge
 * to the edge of the paper, a thin outline around every card, or nothing.
 */
export const GUIDES = ['marks', 'lines', 'outlines', 'none'] as const
/** One of the {@link GUIDES}. */
export type Guides = (typeof GUIDES)[number]

/** The guides the print sheet starts with. */
export const DEFAULT_GUIDES: Guides = 'marks'

/** How the cards sit on one page of a paper: a grid of cards at actual size, centred. */
export interface SheetLayout {
  /** Page width in mm, as the PDF has it: wider than tall when the paper lies landscape. */
  w: number
  /** Page height in mm. */
  h: number
  /** Cards per row. */
  cols: number
  /** Cards per column. */
  rows: number
  /** Whether the page has margins to draw cutting guides in: not when it is the card itself. */
  guides: boolean
}

/** How many cards of `card` mm fit in `length` mm. Rounded so that 63 mm fits once in 63 mm. */
const fit = (length: number, card: number) => Math.floor(length / card + 1e-9)

/**
 * The fullest grid a paper holds: as many cells `cellW` mm wide and a card high as fit inside
 * its margins, with the paper portrait or landscape, whichever holds more (portrait when they
 * hold as many). A cell is a card, or the two faces of a card side by side, to fold.
 */
function fullLayout(paper: Paper, cellW = CARD_W): SheetLayout {
  const { w, h, margin } = PAPERS[paper]
  const grid = (pw: number, ph: number) => ({
    w: pw,
    h: ph,
    cols: fit(pw - 2 * margin, cellW),
    rows: fit(ph - 2 * margin, CARD_H),
    guides: margin > 0,
  })
  const portrait = grid(w, h)
  const landscape = grid(h, w)
  return landscape.cols * landscape.rows > portrait.cols * portrait.rows ? landscape : portrait
}

/**
 * How the pages of double-faced cards to fold are laid out on a paper: a grid of the two faces
 * side by side, `cols` of them in a row. Null when the paper has no room for one inside its
 * margins: the card-sized page.
 */
export function foldLayout(paper: Paper): SheetLayout | null {
  if (!PAPERS[paper].margin) return null
  const layout = fullLayout(paper, 2 * CARD_W)
  return layout.cols * layout.rows ? layout : null
}

/** The most cards one page of a paper holds. */
export function maxCards(paper: Paper): number {
  const { cols, rows } = fullLayout(paper)
  return cols * rows
}

/**
 * Lays out `cards` cards per page on a paper, all it holds when left out (or more than it
 * holds). Fewer cards take the smallest grid they fill, the squarest when two are as small
 * (4 on A4 make 2 × 2, not 3 + 1), on the paper turned as for a full page.
 */
export function sheetLayout(paper: Paper, cards?: number): SheetLayout {
  const full = fullLayout(paper)
  const n = Math.max(1, Math.min(cards ?? Infinity, full.cols * full.rows))
  let best = { cols: full.cols, rows: full.rows }
  /** Empty places, then how far the grid is from square, in mm. */
  const cost = (c: number, r: number) => [c * r - n, Math.abs(c * CARD_W - r * CARD_H)] as const
  for (let c = 1; c <= full.cols; c++) {
    for (let r = 1; r <= full.rows; r++) {
      if (c * r < n) continue
      const [empty, skew] = cost(c, r)
      const [bestEmpty, bestSkew] = cost(best.cols, best.rows)
      if (empty < bestEmpty || (empty === bestEmpty && skew < bestSkew)) best = { cols: c, rows: r }
    }
  }
  return { ...full, ...best }
}
