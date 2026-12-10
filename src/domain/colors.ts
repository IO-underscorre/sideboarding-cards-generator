/**
 * @file Colours printed on the cards. They don't follow the light and dark themes, which only
 * colour the interface (src/styles/tokens.css): a card looks the same on screen and on paper.
 */
import { COLORS, type Border, type Color } from './types'

/** A kind of frame: one colour, gold for three colours or more, or grey for none. */
export type FrameKind = Color | 'multi' | 'colorless'

/** How one kind of frame is painted. Every value is a #rrggbb colour. */
export interface FramePalette {
  /** The frame under its pattern, fading from the top left corner to the bottom right. */
  frame: readonly [light: string, dark: string]
  /** The band around the title bar, the type line, the illustration and the text box. */
  trim: string
  /** Inside the title bar and the type line. */
  bar: string
  /** Inside the text box. */
  box: string
}

/**
 * One palette per kind of frame. The bars and the text box are pale tints of the frame, so the
 * text on them stays dark and easy to read in every colour; the trim is a solid, lighter shade
 * of the frame, as on Magic's cards, set off from both by dark edges.
 */
export const FRAMES: Record<FrameKind, FramePalette> = {
  W: { frame: ['#f5f0dc', '#d8cdab'], trim: '#bcab7f', bar: '#f8f4e6', box: '#f7f3e8' },
  U: { frame: ['#3f83c4', '#154d88'], trim: '#80aad6', bar: '#e2ebf3', box: '#e7eef5' },
  B: { frame: ['#4a4446', '#1b1718'], trim: '#8f8783', bar: '#e3dfdb', box: '#e9e5e1' },
  R: { frame: ['#db5b3b', '#952c19'], trim: '#e38d6e', bar: '#f6e3da', box: '#f7e9e1' },
  G: { frame: ['#43925a', '#195630'], trim: '#82b78d', bar: '#e1ecdf', box: '#e6efe4' },
  multi: { frame: ['#e5c86e', '#a8862c'], trim: '#f0d78a', bar: '#f6efd6', box: '#f7f1de' },
  colorless: { frame: ['#d3d6da', '#8a8f96'], trim: '#e2e5e9', bar: '#eff0f2', box: '#f2f3f5' },
}

/**
 * Mana pip colours: the disc and the letter on it. Also used by the colour picker, where the
 * letter is text: every pair reaches WCAG AA (4.5:1).
 */
export const PIP_COLORS: Record<Color, { fill: string; ink: string }> = {
  W: { fill: '#f7f2df', ink: '#3b3426' },
  U: { fill: '#2f6fb8', ink: '#ffffff' },
  B: { fill: '#2d2829', ink: '#ece5dd' },
  R: { fill: '#cf492e', ink: '#ffffff' },
  G: { fill: '#2f8550', ink: '#ffffff' },
}

/**
 * The outer border, chosen per deck, and the ink of the footer printed on it (the deck's name
 * and the date of the last edit).
 */
export const BORDER_COLORS: Record<Border, { fill: string; ink: string }> = {
  black: { fill: '#111111', ink: '#e9e4da' },
  white: { fill: '#f3f3f1', ink: '#26221d' },
  silver: { fill: '#b5b8be', ink: '#1d1b18' },
}

/** Text on the light bars and in the text box. */
export const CARD_INK = '#1d1a16'
/**
 * The disc at the left end of the title bar of a double-faced card and the chevron on it, which
 * says the card has another face, where Magic marks its double-faced cards.
 */
export const FLIP_BADGE = { fill: CARD_INK, ink: '#f3eee4' } as const
/** The IN heading and the quantities of cards coming in. */
export const IN_COLOR = '#1c6f39'
/** The OUT heading and the quantities of cards going out. */
export const OUT_COLOR = '#a6261d'

/**
 * The WCAG 2 contrast ratio between two #rrggbb colours, from 1 (none) to 21 (black on white).
 * Text needs 4.5 (AA) or 7 (AAA); borders and other shapes that identify a control need 3.
 */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * Colours in the order Magic prints mana symbols: round the colour wheel (W, U, B, R, G) from
 * the colour that keeps the steps even. Allied pairs and shards go one step at a time (G W,
 * W U B), enemy pairs and wedges two (R W, U R W); four colours start after the missing one.
 */
export function manaOrder(colors: readonly Color[]): Color[] {
  const wheel = (start: number, step: number, count: number): Color[] =>
    Array.from({ length: count }, (_, i) => COLORS[(start + i * step) % COLORS.length] as Color)
  const set = new Set(colors)
  const matches = (order: Color[]) => order.length === set.size && order.every((c) => set.has(c))
  if (set.size === 4) {
    const missing = COLORS.findIndex((c) => !set.has(c))
    return wheel(missing + 1, 1, 4)
  }
  if (set.size === 2 || set.size === 3) {
    for (const step of [1, 2]) {
      for (const start of colors) {
        const order = wheel(COLORS.indexOf(start), step, set.size)
        if (matches(order)) return order
      }
    }
  }
  return COLORS.filter((c) => set.has(c))
}

/**
 * The frames a card is painted with: one, or two side by side for two colours, left to right
 * in mana order, like Magic's hybrid cards. Three colours or more make one gold frame.
 */
export function framesFor(colors: readonly Color[]): FrameKind[] {
  if (colors.length === 0) return ['colorless']
  if (colors.length > 2) return ['multi']
  return manaOrder(colors)
}
