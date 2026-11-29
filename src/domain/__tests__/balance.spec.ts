import { describe, expect, it } from 'vitest'
import { getBalance } from '../balance'

describe('getBalance', () => {
  it('is empty with no changes', () => {
    expect(getBalance(0, 0)).toEqual({ state: 'empty', ins: 0, outs: 0, diff: 0 })
  })

  it('is balanced with as many in as out', () => {
    expect(getBalance(5, 5).state).toBe('balanced')
  })

  it('says which side is short and by how much', () => {
    expect(getBalance(6, 5)).toMatchObject({ state: 'tooManyIn', diff: 1 })
    expect(getBalance(2, 5)).toMatchObject({ state: 'tooManyOut', diff: 3 })
  })
})
