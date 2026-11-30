import { describe, expect, it } from 'vitest'
import { claimId, isId, uid } from '../ids'

describe('ids', () => {
  it('makes lowercase alphanumeric ids that isId accepts', () => {
    const id = uid()
    expect(id).toMatch(/^[a-z0-9]{10}$/)
    expect(isId(id)).toBe(true)
    expect(isId('ab12cd34')).toBe(true)
    expect(isId('../etc')).toBe(false)
    expect(isId(42)).toBe(false)
  })

  it('keeps a free valid id, and replaces a taken or invalid one', () => {
    const taken = new Set(['taken001'])
    expect(claimId('mine0001', taken)).toBe('mine0001')
    expect(claimId('taken001', taken)).not.toBe('taken001')
    expect(isId(claimId('NOT VALID', taken))).toBe(true)
    expect(taken.size).toBe(4)
  })
})
