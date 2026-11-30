/** Standard Magic card size, in millimetres. Everything on the card is laid out in mm. */
export const CARD_W = 63
export const CARD_H = 88

/** The optional illustration box under the title bar. */
export const ART_BOX = { x: 5.2, w: 52.6, h: 29.4 } as const

/** Pixels per millimetre for exports. */
export const RESOLUTION = {
  /** 300 dpi PNG. */
  png: 300 / 25.4,
  /** ~305 dpi JPEG pages inside the PDF. */
  pdf: 12,
} as const

/** Uploaded images are cropped to the art box ratio at this width. */
export const ART_PIXELS = { w: 720, h: Math.round((720 * ART_BOX.h) / ART_BOX.w) } as const

export const MM_TO_PT = 72 / 25.4
export const A4 = { w: 210, h: 297 } as const

/** The print sheet: cards at actual size in a grid this many wide and high, on A4. */
export const SHEET_GRID = 3
export const CARDS_PER_SHEET = SHEET_GRID * SHEET_GRID
