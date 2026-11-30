import { describe, expect, it } from 'vitest'
import { luminance, mix } from '../color'

describe('colour helpers', () => {
  it('mixes two colours', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('rgb(0,0,0)')
    expect(mix('#000000', '#ffffff', 1)).toBe('rgb(255,255,255)')
    expect(mix('#ff0000', '#0000ff', 0.5)).toBe('rgb(128,0,128)')
  })

  it('rates brightness from 0 to 1', () => {
    expect(luminance('#000000')).toBe(0)
    expect(luminance('#ffffff')).toBe(1)
    expect(luminance('#ffff00')).toBeGreaterThan(luminance('#0000ff'))
  })
})
