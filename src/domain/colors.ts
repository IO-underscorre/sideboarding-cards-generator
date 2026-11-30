/**
 * @file Colours printed on the cards. They don't follow the light and dark themes, which only
 * colour the interface (src/styles/tokens.css): a card looks the same on screen and on paper.
 */
import type { Border, Color } from './types'

/** Two stops of a frame gradient. */
type Gradient = readonly [light: string, dark: string]

/** Frame gradients: one per colour, plus gold for three or more colours and grey for none. */
export const FRAME_COLORS: Record<Color | 'multi' | 'colorless', Gradient> = {
  W: ['#f4efdc', '#d6c9a0'],
  U: ['#4a86c9', '#1d4c86'],
  B: ['#5a5352', '#252120'],
  R: ['#dd5c3d', '#9c2e1b'],
  G: ['#47985f', '#1e5d34'],
  multi: ['#e4c870', '#b08d33'],
  colorless: ['#d0d3d7', '#8c9096'],
}

/** Mana pip colours: the disc and the letter on it. Also used by the colour picker. */
export const PIP_COLORS: Record<Color, { fill: string; ink: string }> = {
  W: { fill: '#f7f2df', ink: '#3b3426' },
  U: { fill: '#2f6fb8', ink: '#ffffff' },
  B: { fill: '#2d2829', ink: '#ece5dd' },
  R: { fill: '#d34a2f', ink: '#ffffff' },
  G: { fill: '#2f8550', ink: '#ffffff' },
}

/** The outer border, chosen per deck. */
export const BORDER_COLORS: Record<Border, string> = {
  black: '#111111',
  white: '#f3f3f1',
  silver: '#b5b8be',
}

/** Text on the light bars and in the text box. */
export const CARD_INK = '#1d1a16'
/** The IN heading and the quantities of cards coming in. */
export const IN_COLOR = '#1c6f39'
/** The OUT heading and the quantities of cards going out. */
export const OUT_COLOR = '#a6261d'

/** How to paint a card's frame for the opponent's colours. */
export interface FrameStyle {
  /** Gradient stops, evenly spaced. */
  stops: string[]
  direction: 'diagonal' | 'horizontal'
}

/** Mono and colourless frames fade diagonally; two-colour frames split left to right. */
export function frameFor(colors: readonly Color[]): FrameStyle {
  const [first, second] = colors
  if (!first) return { stops: [...FRAME_COLORS.colorless], direction: 'diagonal' }
  if (!second) return { stops: [...FRAME_COLORS[first]], direction: 'diagonal' }
  if (colors.length === 2) {
    const [a0, a1] = FRAME_COLORS[first]
    const [b0, b1] = FRAME_COLORS[second]
    return { stops: [a0, a1, b1, b0], direction: 'horizontal' }
  }
  return { stops: [...FRAME_COLORS.multi], direction: 'diagonal' }
}
