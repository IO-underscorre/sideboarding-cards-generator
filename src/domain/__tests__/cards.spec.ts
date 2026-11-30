import { describe, expect, it } from 'vitest'
import { maxCopies, parseCardInput, qtyOf, setQty, sortByPool, stepQty, totalQty } from '../cards'
import { LIMITS, type CardEntry } from '../types'

describe('card list helpers', () => {
  it('sums quantities', () => {
    expect(totalQty([])).toBe(0)
    expect(
      totalQty([
        { name: 'A', qty: 2 },
        { name: 'B', qty: 3 },
      ]),
    ).toBe(5)
  })

  it('finds quantities without regard to case', () => {
    const list = [{ name: 'Path to Exile', qty: 3 }]
    expect(qtyOf(list, 'path to exile')).toBe(3)
    expect(qtyOf(list, 'Duress')).toBe(0)
  })

  it('adds, updates and removes with setQty', () => {
    const list: CardEntry[] = []
    setQty(list, 'Duress', 2)
    expect(list).toEqual([{ name: 'Duress', qty: 2 }])
    setQty(list, 'duress', 3)
    expect(list).toEqual([{ name: 'Duress', qty: 3 }])
    setQty(list, 'Duress', 0)
    expect(list).toEqual([])
  })

  it('sorts by deck list order, puts unlisted cards last and drops zeroes', () => {
    const pool = [
      { name: 'Path to Exile', qty: 3 },
      { name: 'Rest in Peace', qty: 2 },
    ]
    const plan = [
      { name: 'Duress', qty: 1 },
      { name: 'rest in peace', qty: 2 },
      { name: 'Path to Exile', qty: 3 },
      { name: 'Ghost', qty: 0 },
    ]
    expect(sortByPool(plan, pool).map((c) => c.name)).toEqual([
      'Path to Exile',
      'rest in peace',
      'Duress',
    ])
    expect(plan).toHaveLength(4)
  })
})

describe('copy limits', () => {
  const pool = [{ name: 'Path to Exile', qty: 3 }]

  it('allows as many copies as the list has, or a fixed number for unlisted cards', () => {
    expect(maxCopies(pool, 'path to exile')).toBe(3)
    expect(maxCopies(pool, 'Duress')).toBe(LIMITS.unlistedCopies)
    expect(maxCopies([{ name: 'Mountain', qty: 500 }], 'Mountain')).toBe(LIMITS.qty)
  })

  it('steps within 0 and the maximum', () => {
    expect(stepQty(0, 1, 3)).toBe(1)
    expect(stepQty(2, 4, 3)).toBe(3)
    expect(stepQty(3, 1, 3)).toBe(3)
    expect(stepQty(1, -1, 3)).toBe(0)
    expect(stepQty(0, -1, 3)).toBe(0)
  })

  it('never raises a quantity that is already over the maximum, but lowers it', () => {
    expect(stepQty(4, 1, 3)).toBe(4)
    expect(stepQty(4, -1, 3)).toBe(3)
  })
})

describe('parseCardInput', () => {
  it('reads a bare name as one copy', () => {
    expect(parseCardInput('  Duress ')).toEqual({ name: 'Duress', qty: 1 })
  })

  it('reads a quantity in front', () => {
    expect(parseCardInput('2 Duress')).toEqual({ name: 'Duress', qty: 2 })
    expect(parseCardInput('3x Duress')).toEqual({ name: 'Duress', qty: 3 })
  })

  it('caps the quantity and rejects empty input', () => {
    expect(parseCardInput('500 Duress')).toEqual({ name: 'Duress', qty: 99 })
    expect(parseCardInput('   ')).toBeNull()
  })
})
