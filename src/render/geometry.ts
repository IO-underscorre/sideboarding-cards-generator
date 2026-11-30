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
/** A4 page size in mm. */
export const A4 = { w: 210, h: 297 } as const

/** Cards per row and per column on an A4 print sheet, at actual size. */
export const SHEET_GRID = 3
/** Cards on one A4 print sheet. */
export const CARDS_PER_SHEET = SHEET_GRID * SHEET_GRID
