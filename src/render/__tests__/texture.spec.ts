import { describe, expect, it } from 'vitest'
import { seeded } from '../texture'

describe('seeded', () => {
  it('gives the same numbers for the same seed, so a frame prints as it is previewed', () => {
    const take = (seed: number) => {
      const random = seeded(seed)
      return Array.from({ length: 5 }, () => random())
    }
    expect(take(23)).toEqual(take(23))
    expect(take(23)).not.toEqual(take(24))
  })

  it('stays between 0 and 1', () => {
    const random = seeded(7)
    for (let i = 0; i < 1000; i++) {
      const value = random()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})
