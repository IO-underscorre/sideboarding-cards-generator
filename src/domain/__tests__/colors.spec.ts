import { describe, expect, it } from 'vitest'
import { FRAME_COLORS, frameFor } from '../colors'

describe('frameFor', () => {
  it('fades grey for a colourless matchup and the colour itself for one colour', () => {
    expect(frameFor([])).toEqual({ stops: [...FRAME_COLORS.colorless], direction: 'diagonal' })
    expect(frameFor(['R'])).toEqual({ stops: [...FRAME_COLORS.R], direction: 'diagonal' })
  })

  it('splits two colours left to right, each fading towards the middle', () => {
    const [u0, u1] = FRAME_COLORS.U
    const [r0, r1] = FRAME_COLORS.R
    expect(frameFor(['U', 'R'])).toEqual({ stops: [u0, u1, r1, r0], direction: 'horizontal' })
  })

  it('turns gold for three colours or more', () => {
    expect(frameFor(['U', 'B', 'R'])).toEqual({
      stops: [...FRAME_COLORS.multi],
      direction: 'diagonal',
    })
  })
})
