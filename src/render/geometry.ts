/** Card width in mm, as a real Magic card. Everything on the card is laid out in mm. */
export const CARD_W = 63
/** Card height in mm. */
export const CARD_H = 88

/** Radius of the card's corners in mm, measured on Magic cards. */
export const CORNER = 2.9
/** Width of the outer border on the sides and at the top, in mm, as on Magic cards. */
export const BORDER = 2.46
/** Height of the border at the bottom, in mm, as on Magic cards: it holds the footer. */
export const FOOTER_H = 6.3

/**
 * The optional illustration box under the title bar, as wide as the text box. Its ratio is the
 * one images are cropped to (see ART_PIXELS), so keep it when changing the size.
 */
export const ART_BOX = { x: 4.75, w: 53.5, h: 29.9 } as const

/** The coloured frame inside the border, with its pattern. */
export const FRAME = {
  x: BORDER,
  y: BORDER,
  w: CARD_W - 2 * BORDER,
  h: CARD_H - BORDER - FOOTER_H,
  /** Radius of its top corners. */
  r: 1,
  /**
   * Near the bottom the frame narrows, as on Magic cards: between `from` and `to` (mm from the
   * top) its sides curve in by `inset` mm and the border rises beside it. Under that, the foot
   * is exactly as wide as the text box, with the same corners (`r`), so the border meets the
   * text box's own edge.
   */
  foot: { from: 74, to: 77.8, inset: ART_BOX.x - BORDER, r: 0.8 },
} as const

/** The title bar, wider than the text box, as on Magic cards. */
export const BAR = { x: 3.55, w: CARD_W - 2 * 3.55 } as const

/**
 * A part of the frame that holds one face: the whole frame of a card, or a half of a split card,
 * in the millimetres of the card as it is read. The title bar and the text box sit inside it;
 * near its bottom it narrows into a foot as wide as the text box (see FRAME.foot), so the
 * border meets the text box's edge.
 */
export interface Column {
  /** Left edge, in mm. */
  x: number
  /** Top edge, in mm. */
  y: number
  /** Width, in mm. */
  w: number
  /** Height, in mm. */
  h: number
  /** Gap between the column's sides and the title bar, in mm. */
  bar: number
  /** Gap between the column's sides and the text box, in mm: also how far the foot narrows. */
  box: number
  /** Space between the text box's sides and its text, in mm. */
  pad: number
}

/** The frame of a card with one face on its front. */
export const FULL_COLUMN: Column = {
  x: FRAME.x,
  y: FRAME.y,
  w: FRAME.w,
  h: FRAME.h,
  bar: BAR.x - FRAME.x,
  box: ART_BOX.x - FRAME.x,
  pad: 2.1,
}

/** Space between the two halves of a split card, in mm, where the border shows. */
export const SPLIT_GAP = 1.2

/** Width of a half of a split card as it is read, in mm. */
const HALF_W = (CARD_H - FOOTER_H - BORDER - SPLIT_GAP) / 2

/**
 * The halves of a split card, left and right as it is read: the card is turned a quarter
 * clockwise, as on Magic's split cards, so its bottom border, with the footer, is on the left
 * (see `turned` in painter.ts). Each half is a card of its own, with no footer, its title bar
 * and text box closer to its sides than on a whole card to leave the text more room.
 */
export const SPLIT_COLUMNS: readonly [Column, Column] = [
  { x: FOOTER_H, y: BORDER, w: HALF_W, h: CARD_W - 2 * BORDER, bar: 0.8, box: 1.6, pad: 1.8 },
  {
    x: FOOTER_H + HALF_W + SPLIT_GAP,
    y: BORDER,
    w: HALF_W,
    h: CARD_W - 2 * BORDER,
    bar: 0.8,
    box: 1.6,
    pad: 1.8,
  },
]

/** Pixels per millimetre for exports. */
export const RESOLUTION = {
  /** 300 dpi PNG. */
  png: 300 / 25.4,
  /** ~305 dpi JPEG pages inside the PDF. */
  pdf: 12,
} as const

/** Uploaded images are cropped to the art box ratio at this width. */
export const ART_PIXELS = { w: 720, h: Math.round((720 * ART_BOX.h) / ART_BOX.w) } as const

/** PDF points per millimetre (a point is 1/72 inch). */
export const MM_TO_PT = 72 / 25.4
