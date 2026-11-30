import { describe, expect, it } from 'vitest'
import {
  BORDER_COLORS,
  CARD_INK,
  FRAMES,
  IN_COLOR,
  OUT_COLOR,
  framesFor,
  manaOrder,
} from '../colors'
import { BORDERS } from '../types'

/** WCAG contrast ratio between two #rrggbb colours, from 1 to 21. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

describe('manaOrder', () => {
  it('goes one step round the wheel for allied pairs and shards', () => {
    expect(manaOrder(['W', 'U'])).toEqual(['W', 'U'])
    expect(manaOrder(['W', 'G'])).toEqual(['G', 'W'])
    expect(manaOrder(['W', 'U', 'G'])).toEqual(['G', 'W', 'U'])
    expect(manaOrder(['W', 'R', 'G'])).toEqual(['R', 'G', 'W'])
  })

  it('goes two steps for enemy pairs and wedges', () => {
    expect(manaOrder(['W', 'R'])).toEqual(['R', 'W'])
    expect(manaOrder(['U', 'G'])).toEqual(['G', 'U'])
    expect(manaOrder(['W', 'U', 'R'])).toEqual(['U', 'R', 'W'])
    expect(manaOrder(['W', 'B', 'R'])).toEqual(['R', 'W', 'B'])
    expect(manaOrder(['U', 'R', 'G'])).toEqual(['G', 'U', 'R'])
  })

  it('starts four colours after the missing one, and keeps one or five as they are', () => {
    expect(manaOrder(['W', 'U', 'B', 'G'])).toEqual(['G', 'W', 'U', 'B'])
    expect(manaOrder(['U', 'B', 'R', 'G'])).toEqual(['U', 'B', 'R', 'G'])
    expect(manaOrder(['B'])).toEqual(['B'])
    expect(manaOrder(['W', 'U', 'B', 'R', 'G'])).toEqual(['W', 'U', 'B', 'R', 'G'])
  })
})

describe('framesFor', () => {
  it('paints grey for a colourless matchup and the colour itself for one colour', () => {
    expect(framesFor([])).toEqual(['colorless'])
    expect(framesFor(['R'])).toEqual(['R'])
  })

  it('sets two colours side by side, in mana order', () => {
    expect(framesFor(['U', 'R'])).toEqual(['U', 'R'])
    expect(framesFor(['W', 'R'])).toEqual(['R', 'W'])
  })

  it('turns gold for three colours or more', () => {
    expect(framesFor(['U', 'B', 'R'])).toEqual(['multi'])
    expect(framesFor(['W', 'U', 'B', 'R', 'G'])).toEqual(['multi'])
  })
})

describe('card colours', () => {
  it('keep the text readable on every bar and text box (WCAG AA, 4.5:1)', () => {
    for (const [kind, palette] of Object.entries(FRAMES)) {
      for (const fill of [palette.bar, palette.box]) {
        expect(contrast(CARD_INK, fill), `${kind} ${fill}`).toBeGreaterThanOrEqual(4.5)
      }
      expect(contrast(IN_COLOR, palette.box), `${kind} IN`).toBeGreaterThanOrEqual(4.5)
      expect(contrast(OUT_COLOR, palette.box), `${kind} OUT`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('keep the footer readable on every border', () => {
    for (const border of BORDERS) {
      const { fill, ink } = BORDER_COLORS[border]
      expect(contrast(ink, fill), border).toBeGreaterThanOrEqual(4.5)
    }
  })
})
