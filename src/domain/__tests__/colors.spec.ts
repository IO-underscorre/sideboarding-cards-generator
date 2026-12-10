import { describe, expect, it } from 'vitest'
import {
  BORDER_COLORS,
  CARD_INK,
  FLIP_BADGE,
  FRAMES,
  IN_COLOR,
  OUT_COLOR,
  PIP_COLORS,
  contrastRatio as contrast,
  framesFor,
  manaOrder,
} from '../colors'
import { BORDERS } from '../types'

describe('contrastRatio', () => {
  it('goes from 1 for the same colour to 21 for black on white, either way round', () => {
    expect(contrast('#777777', '#777777')).toBe(1)
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5)
  })

  it('matches the WCAG figures for known pairs', () => {
    // #767676 on white is the classic lightest grey that passes AA.
    expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
    expect(contrast('#595959', '#ffffff')).toBeCloseTo(7, 1)
  })
})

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

  it('keep the letter of every mana pip readable, also as the text of the colour buttons', () => {
    for (const [color, { fill, ink }] of Object.entries(PIP_COLORS)) {
      expect(contrast(ink, fill), color).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('keep the chevron of a double-faced card clear on its disc and the disc on every trim', () => {
    expect(contrast(FLIP_BADGE.ink, FLIP_BADGE.fill)).toBeGreaterThanOrEqual(4.5)
    for (const [kind, palette] of Object.entries(FRAMES)) {
      expect(contrast(FLIP_BADGE.fill, palette.trim), kind).toBeGreaterThanOrEqual(3)
    }
  })
})
